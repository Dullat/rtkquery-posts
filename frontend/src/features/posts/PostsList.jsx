import React, { useEffect } from 'react'
import { useGetAllPostsQuery } from './postsApi'
import { Link } from 'react-router-dom'

const PostsList = () => {
    const { data: posts, isLoading, isError, error, isSuccess } = useGetAllPostsQuery()

    useEffect(() => {
        if (isSuccess) {
            console.log(posts)
        }
    })
    return (
        <div>
            PostsList
            <ul className='flex flex-col gap-4'>
                {
                    isSuccess && posts.map(post => (
                        <li key={post._id} className=''>
                            <p>{post.title}</p>
                            <p>{post.content}</p>
                            <Link to={`${post._id}`}>visit</Link>
                        </li>
                    ))
                }
            </ul>
        </div>
    )
}

export default PostsList