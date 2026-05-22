import { useAuth } from '@/context/AuthContext'
import { db, doc, updateDoc, arrayUnion, arrayRemove } from '@/lib/firebase'
import toast from 'react-hot-toast'

export function useFollow() {
  const { user, profile, refreshProfile } = useAuth()

  const isFollowing = (targetUid) => profile?.following?.includes(targetUid) ?? false

  const toggleFollow = async (targetUid) => {
    if (!user || !profile) return toast.error('Please log in.')
    if (targetUid === user.uid) return

    const following = isFollowing(targetUid)

    await Promise.all([
      // update current user's following list
      updateDoc(doc(db, 'users', user.uid), {
        following: following ? arrayRemove(targetUid) : arrayUnion(targetUid),
      }),
      // update target user's followers list
      updateDoc(doc(db, 'users', targetUid), {
        followers: following ? arrayRemove(user.uid) : arrayUnion(user.uid),
      }),
    ])

    await refreshProfile()
  }

  return { isFollowing, toggleFollow }
}
