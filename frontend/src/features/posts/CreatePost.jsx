import { Form, redirect } from "react-router-dom"
import { useCreatePostMutation } from './postsApi'
import { api } from '../../services/api'
import store from "../../app/store"

export const createPostAction = async ({ request }) => {
    const formData = await request.formData()
    const title = formData.get("title")
    const content = formData.get("content")
    const rawTags = formData.get("tags")

    let tagsArray = []

    if (rawTags) {
        tagsArray = rawTags.split(/[\s,]+/).filter(tag => tag.trim() !== "")
    }

    const post = { title, content, tags: tagsArray }

    try {
        const res = await store.dispatch(api.endpoints.createPost.initiate(post)).unwrap()
        await new Promise(resolve => setTimeout(resolve, 50))
        console.log(res.data, res)
        return redirect("/post")
    } catch (error) {
        console.log(error)
    }
}

const CreatePost = () => {
    return (
        <div>
            <h1>Create Post</h1>
            <Form method="POST" >
                <div>
                    <label htmlFor="title">Title</label>
                    <input name='title' id='title' type='text' placeholder='Provide a title' required />
                </div>
                <div>
                    <label htmlFor="content">Content</label>
                    <textarea name="content" rows={4} type="text" required />
                </div>
                <div>
                    <label htmlFor="tags">Content</label>
                    <textarea name="tags" id="tags" rows={4} type="text" placeholder='#trending #new #2026' />
                </div>
                <button type='submit'>create post</button>
            </Form>
        </div>
    )
}

export default CreatePost