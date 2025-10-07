import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useGetPostByIdQuery } from './postsApi'

const PostById = () => {
    const {postId} = useParams()
    const { data: post, isLoading, isError, error, isSuccess } = useGetPostByIdQuery(postId)

    useEffect(() => {
        if (isSuccess) {
            console.log(post)
        }
    })

    const onReact = (reactionType) => {
        console.log(reactionType)
    }

    if(!isSuccess) return (<p>loading</p>)
    return (
        <div>
            <h2>{post.title}</h2>
            <p>{post.content}</p>

            <div>
                <strong>Author:</strong> {post.author.firstname} {post.author.lastname} ({post.author.email})
            </div>

            <div>
                <strong>Tags:</strong> {post.tags.length > 0 ? post.tags.join(', ') : 'No tags'}
            </div>

            <div>
                <strong>Reactions:</strong>
                <div>
                    <button onClick={() => onReact('heart')}>❤️ {post.reactions.heart.length}</button>
                    <button onClick={() => onReact('rocket')}>🚀 {post.reactions.rocket.length}</button>
                    <button onClick={() => onReact('thumbsup')}>👍 {post.reactions.thumbsup.length}</button>
                </div>
            </div>

            <div>
                <small>Created: {new Date(post.createdAt).toLocaleString()}</small>
            </div>
            <div>
                <small>Updated: {new Date(post.updatedAt).toLocaleString()}</small>
            </div>
        </div>
    );
}

export default PostById