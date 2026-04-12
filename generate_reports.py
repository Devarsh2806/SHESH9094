import os
import re

roadmap_path = 'SHESH_ROADMAP.md'
reports_dir = 'Reports'

if not os.path.exists(reports_dir):
    os.makedirs(reports_dir)

with open(roadmap_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

current_week = None
current_week_title = None

week_pattern = re.compile(r'### \*\*Week (\d+):\s*(.*?)\*\*')
day_pattern = re.compile(r'-\s*\*\*Day (\d+)\s*\((.*?)\):\*\*\s*(.*)')

def write_weekly_report(week_num, week_title, week_dir):
    file_path = os.path.join(week_dir, f'Week_{week_num:02d}_Summary.md')
    content = f"""# Weekly Report - Week {week_num}
**Theme:** {week_title}

## Summary of Accomplishments:
- 

## Mentor Sign-off:
- Date: 
- Signature: 
"""
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)

for line in lines:
    line = line.strip()
    
    week_match = week_pattern.search(line)
    if week_match:
        if current_week is not None:
            write_weekly_report(current_week, current_week_title, os.path.join(reports_dir, f'Week_{current_week:02d}'))
            
        current_week = int(week_match.group(1))
        current_week_title = week_match.group(2).strip()
        
        week_dir = os.path.join(reports_dir, f'Week_{current_week:02d}')
        os.makedirs(week_dir, exist_ok=True)
        continue
    
    day_match = day_pattern.search(line)
    if day_match and current_week:
        day_num = int(day_match.group(1))
        date_str = day_match.group(2).strip()
        task_desc = day_match.group(3).strip()
        
        safe_date = date_str.replace(' ', '_').replace(',', '')
        filename = f'{safe_date}_Day_{day_num}.md'
        file_path = os.path.join(reports_dir, f'Week_{current_week:02d}', filename)
        
        content = f"""# Daily Report
**Date:** {date_str}, 2026
**Week:** {current_week}
**Day:** {day_num}

## 🎯 Task Assigned:
- {task_desc}

## ✅ Accomplishments:
- [ ] 

## 🛑 Blockers / Issues:
- None

## ⏭️ Next Steps:
- 
"""
        with open(file_path, 'w', encoding='utf-8') as rf:
            rf.write(content)

if current_week is not None:
    write_weekly_report(current_week, current_week_title, os.path.join(reports_dir, f'Week_{current_week:02d}'))

print(f"Daily and Weekly report files generated successfully in '{reports_dir}' directory!")
