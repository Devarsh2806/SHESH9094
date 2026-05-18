# SHESH9094 DIAMOND MODELS AGGREGATOR
# Final Production Architecture 3.0

from .user import User, UserSettings, UserProfile, ActivityLog, user_interests
from .article import Article, Category, article_categories
from .source import Source
from .workspace import WorkspaceCollection, Bookmark, UserNote, Flashcard
from .exam import SyllabusTarget, PracticeQuestion, UserQuestionResult, MockTest, UserMockAttempt
from .social import StudyGroup, SocialThread, Comment, group_members
from .gamification import Achievement, UserAchievement, LeaderboardEntry
from .analytics import ReadingEvent, SessionLog, FeatureUsage
from .credibility import CredibilityScore, SourceReputation
from .notification import Notification, NotificationSettings

__all__ = [
    # User
    "User", "UserSettings", "UserProfile", "ActivityLog", "user_interests",
    # Content
    "Article", "Category", "article_categories",
    "Source",
    # Workspace
    "WorkspaceCollection", "Bookmark", "UserNote", "Flashcard",
    # Exam
    "SyllabusTarget", "PracticeQuestion", "UserQuestionResult", "MockTest", "UserMockAttempt",
    # Social
    "StudyGroup", "SocialThread", "Comment", "group_members",
    # Gamification
    "Achievement", "UserAchievement", "LeaderboardEntry",
    # Analytics
    "ReadingEvent", "SessionLog", "FeatureUsage",
    # Credibility
    "CredibilityScore", "SourceReputation",
    # Notifications
    "Notification", "NotificationSettings",
]
