import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { addNote, setActiveNote, updateNote } from '../../store/workspaceSlice';
import AppLayout from '../../components/layout/AppLayout';
import {
  Plus, Save, Search, FileText, Brain, Clock, Mic, Link2, Tag, Loader2, Camera
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { api } from '../../api/client';

export default function Notes() {
  const dispatch = useDispatch();
  const { notes, folders, activeNote } = useSelector((s: RootState) => s.workspace);
  const [selectedNote, setSelectedNote] = useState(notes[0] || null);
  const [searchQ, setSearchQ] = useState('');
  const [editorContent, setEditorContent] = useState(selectedNote?.content || '');
  const [editorTitle, setEditorTitle] = useState(selectedNote?.title || '');
  const [isDirty, setIsDirty] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const [isIngesting, setIsIngesting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = notes.filter(n =>
    !searchQ || n.title.toLowerCase().includes(searchQ.toLowerCase())
  );

  const handleSelectNote = (note: typeof notes[0]) => {
    setSelectedNote(note);
    setEditorContent(note.content);
    setEditorTitle(note.title);
    setIsDirty(false);
    dispatch(setActiveNote(note.id));
  };

  // ── REAL-TIME CLOUD SYNCHRONIZATION ──
  useEffect(() => {
    if (!selectedNote || !isDirty) return;

    const handler = setTimeout(async () => {
      setIsSyncing(true);
      try {
        // 1. Update Remote Registry
        await api.workspace.notes.update(selectedNote.id, {
          title: editorTitle,
          content: editorContent
        });

        // 2. Commit to Local Store
        dispatch(updateNote({
          id: selectedNote.id,
          content: editorContent,
          title: editorTitle
        }));

        setIsDirty(false);
        console.log(`[S9-REGISTRY] Artifact ${selectedNote.id} synchronized to cloud.`);
      } catch (err) {
        console.error("[S9-REGISTRY] Synchronization failure:", err);
        toast.error("Cloud Sync Interrupted");
      } finally {
        setIsSyncing(false);
      }
    }, 1200);

    return () => clearTimeout(handler);
  }, [editorContent, editorTitle, selectedNote, isDirty, dispatch]);
  const handleNewNote = async () => {
    try {
      setIsSyncing(true);
      const newNote = await api.workspace.notes.create({
        title: 'Untitled Note',
        content: '',
        article_id: activeNote || undefined
      });
      dispatch(addNote(newNote));
      setSelectedNote(newNote);
      setEditorContent(newNote.content);
      setEditorTitle(newNote.title);
      dispatch(setActiveNote(newNote.id));
      setIsDirty(false);
      toast.success('New note created in cloud.');
    } catch (err) {
      console.error("[S9-REGISTRY] Initialization failure:", err);
      toast.error("Failed to initialize cloud artifact.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleIngestArtifact = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeNote) return;

    setIsIngesting(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.ai.ocr(formData);

      if (response.status === 'success') {
        const currentBody = editorContent || '';
        const newBody = `${currentBody}\n\n--- INGESTED ARTIFACT (${new Date().toLocaleDateString()}) ---\n${response.extracted_text}`;
        setEditorContent(newBody);
        setIsDirty(true);
        toast.success('Artifact Digested Successfully');
      } else {
        toast.error('Ingestion Failed');
      }
    } catch (err) {
      toast.error('Neural Link Timeout');
      console.error(err);
    } finally {
      setIsIngesting(false);
    }
  };

  const [now] = useState(() => Date.now());

  const timeAgo = (iso: string) => {
    const publishedTime = new Date(iso).getTime();
    const h = Math.floor((now - publishedTime) / 3600000);
    if (h < 1) return 'Just now';
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  return (
    <AppLayout>
      <div className="flex gap-0 -m-6 h-[calc(100vh-64px)] overflow-hidden">

        {/* ── Notes List Panel ── */}
        <div className="w-72 border-r border-[hsl(var(--border-subtle))] flex flex-col bg-[hsl(var(--bg-surface))]">
          <div className="p-4 border-b border-[hsl(var(--border-subtle))]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-sm text-[hsl(var(--text-primary))]">Notes</h2>
              <button onClick={handleNewNote} className="btn-primary text-xs py-1.5 px-3">
                <Plus size={12} /> New
              </button>
            </div>
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--text-muted))]" />
              <input
                className="input-field pl-8 text-xs h-8"
                placeholder="Search notes..."
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
              />
            </div>
          </div>

          {/* Folders */}
          <div className="p-3 border-b border-[hsl(var(--border-subtle))]">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[hsl(var(--text-muted))] mb-2">Folders</p>
            {folders.slice(0, 4).map(folder => (
              <button key={folder.id} className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-[hsl(var(--bg-elevated))] text-left transition-colors">
                <span style={{ color: folder.color }}>{folder.icon}</span>
                <span className="text-xs text-[hsl(var(--text-secondary))] flex-1 truncate">{folder.name}</span>
                <span className="text-[10px] text-[hsl(var(--text-muted))]">{folder.articleCount}</span>
              </button>
            ))}
          </div>

          {/* Notes */}
          <div className="flex-1 overflow-y-auto p-3 space-y-1 no-scrollbar">
            {filtered.map(note => (
              <button
                key={note.id}
                onClick={() => handleSelectNote(note)}
                className={`w-full text-left p-3 rounded-xl transition-all ${selectedNote?.id === note.id ? 'bg-[hsl(var(--clr-primary)/0.1)] border border-[hsl(var(--clr-primary)/0.2)]' : 'hover:bg-[hsl(var(--bg-elevated))]'}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-semibold text-[hsl(var(--text-primary))] truncate flex-1">{note.title}</p>
                  <span className="text-[10px] text-[hsl(var(--text-muted))] ml-2 shrink-0">{timeAgo(note.last_edited_at)}</span>
                </div>
                <p className="text-[10px] text-[hsl(var(--text-muted))] line-clamp-1">{note.content.replace(/[#*[\]]/g, '').slice(0, 60)}</p>
                <div className="flex gap-1 mt-1.5 flex-wrap">
                  {(note.tags || []).slice(0, 2).map(tag => (
                    <span key={tag} className="tag text-[9px] py-0 px-1.5">{tag}</span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ── Editor Panel ── */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedNote ? (
            <>
              {/* Editor toolbar */}
              <div className="px-6 py-3 border-b border-[hsl(var(--border-subtle))] flex items-center gap-3 bg-[hsl(var(--bg-surface))]">
                <div className="flex gap-1">
                  {['Bold', 'Italic', 'H2', 'Link', 'List'].map(fmt => (
                    <button key={fmt} className="px-2 py-1 rounded text-xs text-[hsl(var(--text-muted))] hover:bg-[hsl(var(--bg-elevated))] hover:text-[hsl(var(--text-primary))] transition-colors font-mono">
                      {fmt === 'Bold' ? 'B' : fmt === 'Italic' ? 'I' : fmt}
                    </button>
                  ))}
                </div>
                <div className="flex-1" />
                <button onClick={() => toast('🧠 AI Assist — scroll down to the AI Suggestions panel to generate flashcards, summaries & outlines!', { icon: '💡', duration: 4000 })} className="p-2 rounded-lg hover:bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] transition-colors tooltip" data-tooltip="AI Assist">
                  <Brain size={14} />
                </button>
                <button onClick={() => toast('🎤 Voice Notes — coming soon! Dictate notes hands-free.', { icon: '🎤', duration: 3000 })} className="p-2 rounded-lg hover:bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] transition-colors tooltip" data-tooltip="Voice Note">
                  <Mic size={14} />
                </button>
                <button onClick={() => toast('🔗 Link Article — type [[Article Title]] anywhere in your note to create a wiki-style link!', { icon: '📌', duration: 5000 })} className="p-2 rounded-lg hover:bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] transition-colors tooltip" data-tooltip="Link Article">
                  <Link2 size={14} />
                </button>
                <div className="flex items-center gap-3">
                  {isSyncing ? (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[hsl(var(--clr-primary)/0.1)] border border-[hsl(var(--clr-primary)/0.2)]">
                      <Loader2 size={10} className="animate-spin text-[hsl(var(--clr-primary))]" />
                      <span className="text-[10px] font-bold text-[hsl(var(--clr-primary))] uppercase tracking-tighter">Syncing Intelligence...</span>
                    </div>
                  ) : isDirty ? (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-500 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500"></span>
                      </span>
                      <span className="text-[10px] font-bold text-yellow-500 uppercase tracking-tighter">Unsaved Changes</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-bold uppercase tracking-tighter">
                      <Save size={10} /> Saved to Matrix
                    </div>
                  )}
                  {selectedNote && (
                    <span className="text-[10px] text-[hsl(var(--text-muted))] font-medium flex items-center gap-1.5">
                      <Clock size={10} />
                      {timeAgo(selectedNote.last_edited_at)}
                    </span>
                  )}
                </div>
              </div>

              {/* Editor content */}
              <div className="flex-1 overflow-y-auto p-8 max-w-3xl mx-auto w-full">
                <input
                  className="w-full text-2xl font-bold bg-transparent border-none outline-none text-[hsl(var(--text-primary))] mb-4 placeholder:text-[hsl(var(--text-muted))]"
                  value={editorTitle}
                  onChange={e => { setEditorTitle(e.target.value); setIsDirty(true); }}
                  placeholder="Note title..."
                />

                <div className="flex items-center gap-3 mb-6 text-xs text-[hsl(var(--text-muted))]">
                  <span className="flex items-center gap-1"><Clock size={11} /> {timeAgo(selectedNote.last_edited_at)}</span>
                  {(selectedNote.tags || []).map(tag => (
                    <span key={tag} className="flex items-center gap-1"><Tag size={10} /> {tag}</span>
                  ))}
                </div>

                <textarea
                  className="w-full bg-transparent border-none outline-none text-[hsl(var(--text-secondary))] text-sm leading-8 resize-none min-h-96 placeholder:text-[hsl(var(--text-muted))] font-sans"
                  value={editorContent}
                  onChange={e => { setEditorContent(e.target.value); setIsDirty(true); }}
                  placeholder="Start writing... Use ** for bold, ## for headers, [[Article Title]] to link articles..."
                />

                {/* AI suggestions tray */}
                <div className="mt-6 p-4 rounded-xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))]">
                  <div className="flex items-center gap-2 mb-3">
                    <Brain size={13} className="text-[hsl(var(--clr-primary))]" />
                    <span className="text-xs font-semibold text-[hsl(var(--text-primary))]">AI Suggestions</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={!activeNote || isIngesting}
                      className="flex-1 px-3 py-2 bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] rounded-xl text-xs font-bold text-[hsl(var(--text-primary))] hover:bg-[hsl(var(--clr-primary)/0.1)] transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
                    >
                      {isIngesting ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} className="group-hover:scale-110 transition-transform" />}
                      {isIngesting ? 'Ingesting...' : 'Ingest Artifact'}
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleIngestArtifact}
                      className="hidden"
                      accept="image/*"
                    />
                    {['Summarize my notes', 'Generate flashcards', 'Create study outline', 'Find related articles'].map(s => (
                      <button key={s} className="tag text-[10px] py-1">{s}</button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <FileText size={48} className="mx-auto text-[hsl(var(--text-muted))] mb-4" />
                <h3 className="text-lg font-bold text-[hsl(var(--text-primary))] mb-2">No note selected</h3>
                <p className="text-sm text-[hsl(var(--text-muted))] mb-4">Select a note or create a new one</p>
                <button onClick={handleNewNote} className="btn-primary">
                  <Plus size={14} /> New Note
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
