"""
UniMatch Kenya Discovery Algorithm
Scoring-based profile ranking for discovery feed.

Score Calculation:
- Shared interests: 40%
- Profile completeness: 20%
- Last active recency: 25%
- Randomness factor: 15%
"""

from django.db.models import Q
from django.utils import timezone
from datetime import timedelta
from apps.users.models import User, UserBlock
from apps.matching.models import Swipe, SuperLike
import random
import logging

logger = logging.getLogger(__name__)


class DiscoveryAlgorithm:
    """
    Intelligent discovery feed algorithm based on:
    1. Interaction mode matching (relationship/friendship/campus_vibes)
    2. Shared interests (weighted)
    3. Profile completeness (engagement signal)
    4. Recent activity (freshness factor)
    5. Randomness (feed variety)
    """
    
    def __init__(self, user):
        self.user = user
        self.batch_size = 20  # Return top 20 candidates per batch
        
    def get_candidates(self):
        """
        Get discovery candidates for user.
        
        Exclusions:
        - Users already swiped on
        - Users who blocked current user
        - Users current user blocked
        - Suspended/banned users
        
        Filtering:
        - Same interaction mode only (IMPORTANT)
        - Different user
        - Account verified
        """
        # Get current user's interaction mode
        if not self.user.interaction_mode:
            return User.objects.none()
        
        # Build base queryset
        candidates = User.objects.filter(
            is_email_verified=True,
            is_suspended=False,
            is_banned=False,
            interaction_mode=self.user.interaction_mode,  # Same mode only
        ).exclude(id=self.user.id)
        
        # Exclude users already swiped on
        swiped_ids = Swipe.objects.filter(
            swiper=self.user
        ).values_list('swiped_id', flat=True)
        candidates = candidates.exclude(id__in=swiped_ids)
        
        # Exclude blocks (both directions)
        blocked_ids = UserBlock.objects.filter(
            Q(blocker=self.user) | Q(blocked_user=self.user)
        ).values_list('blocker_id', 'blocked_user_id')
        block_ids = set()
        for blocker_id, blocked_id in blocked_ids:
            block_ids.add(blocker_id)
            block_ids.add(blocked_id)
        candidates = candidates.exclude(id__in=block_ids)
        
        return candidates
    
    def calculate_score(self, user, candidate):
        """
        Calculate match score for candidate based on weighted formula:
        - Shared interests: 40%
        - Profile completeness: 20%
        - Recent activity: 25%
        - Randomness: 15%
        """
        score = 0
        
        # 1. Shared Interests (40%)
        try:
            user_interests = set(
                user.profile.interests.values_list('interest_id', flat=True)
            )
            candidate_interests = set(
                candidate.profile.interests.values_list('interest_id', flat=True)
            )
            
            shared_count = len(user_interests & candidate_interests)
            total_count = max(len(user_interests | candidate_interests), 1)
            interest_score = (shared_count / total_count) * 40
        except:
            interest_score = 0
        
        # 2. Profile Completeness (20%)
        try:
            completeness = candidate.profile.profile_completeness / 100
            completeness_score = completeness * 20
        except:
            completeness_score = 0
        
        # 3. Recent Activity (25%)
        try:
            now = timezone.now()
            days_since_active = (now - candidate.last_active).days
            
            if days_since_active <= 1:
                recency_score = 25
            elif days_since_active <= 7:
                recency_score = 25 * (1 - (days_since_active / 7) * 0.5)
            else:
                recency_score = 5
        except:
            recency_score = 0
        
        # 4. Randomness (15%)
        randomness_score = random.random() * 15
        
        # Total score
        total_score = interest_score + completeness_score + recency_score + randomness_score
        return round(total_score, 2)
    
    def get_scored_candidates(self, candidates):
        """Score all candidates and return top 20"""
        scored = []
        
        for candidate in candidates[:100]:
            score = self.calculate_score(self.user, candidate)
            scored.append((candidate, score))
        
        # Sort by score descending
        scored.sort(key=lambda x: x[1], reverse=True)
        
        # Return top 20
        return scored[:self.batch_size]
    
    def get_discovery_batch(self):
        """Get next batch of discovery profiles"""
        try:
            candidates = self.get_candidates()
            if not candidates.exists():
                return {
                    'profiles': [],
                    'has_more': False,
                    'total_count': 0,
                    'message': 'No more profiles available. Check back later!',
                }
            
            scored_candidates = self.get_scored_candidates(candidates)
            
            # Build profile data for frontend
            profiles = []
            for user, score in scored_candidates:
                try:
                    profile = user.profile
                    profiles.append({
                        'id': str(user.id),
                        'display_alias': profile.display_alias,
                        'avatar_config': profile.avatar_config,
                        'tagline': profile.tagline,
                        'faculty': profile.faculty,
                        'year_range': profile.year_range,
                        'interests': [
                            i.interest.name 
                            for i in profile.interests.all()[:3]
                        ],
                        'current_mood': profile.current_mood,
                    })
                except Exception as e:
                    logger.warning(f"Error processing profile {user.id}: {str(e)}")
                    continue
            
            return {
                'profiles': profiles,
                'has_more': len(profiles) >= self.batch_size,
                'total_count': candidates.count(),
            }
            
        except Exception as e:
            logger.error(f"Discovery algorithm error for user {self.user.id}: {str(e)}")
            return {
                'profiles': [],
                'has_more': False,
                'error': 'Error loading profiles. Please try again.',
            }


def get_discovery_batch_for_user(user):
    """Helper function to get discovery batch for a user"""
    algorithm = DiscoveryAlgorithm(user)
    return algorithm.get_discovery_batch()

    return candidates[:20]
