import React from 'react'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '../auth/authSlice'
import { usePatchReactionMutation } from './postsApi'

const ReactionButtons = ({ post }) => {
    const [pathReaction, { isLoading }] = usePatchReactionMutation()
    const currentUser = useSelector(selectCurrentUser)
    const onReact = async (reactionType, operationType) => {
        console.log(reactionType, post.reactions, currentUser, "hahahahah")
        if (!currentUser) {
            alert("you need to login first")
            return
        }

        try {
            const res = await pathReaction({ postId: post._id, userId: currentUser._id, reaction: reactionType, operationType }).unwrap()
            console.log(res)
        } catch (error) {
            console.log(error)
        }
    }
    return (
        <div>
            <strong>Reactions:</strong>
            <div className="flex flex-col gap-2 *:flex *:gap-2 *:items-center">
                <div className="flex items-center gap-2">
                    <button onClick={() => onReact('heart', 'add-reaction')}>❤️ Up-vote</button>
                    <p>❤️ {post.reactions.heart.length}</p>
                    <button onClick={() => onReact('heart', 'remove-reaction')}>❤️ Down-vote</button>
                </div>
                <div>
                    <button onClick={() => onReact('rocket', 'add-reaction')}>🚀 Up-vote</button>
                    <p>🚀 {post.reactions.rocket.length}</p>
                    <button onClick={() => onReact('rocket', 'remove-reaction')}>🚀 Down-vote</button>
                </div>
                <div>
                    <button onClick={() => onReact('thumbsup', 'add-reaction')}>👍 Up-vote</button>
                    <p>👍 {post.reactions.thumbsup.length}</p>
                    <button onClick={() => onReact('thumbsup', 'remove-reaction')}>👍 Down-vote</button>
                </div>
            </div>
        </div>

    )
}

export default ReactionButtons