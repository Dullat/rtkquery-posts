import React from 'react'
import { Form, redirect, useLoaderData } from 'react-router-dom'
import store from "../../app/store"
import { api } from "../../services/api"

export const postLoader = async ({ params }) => {
    try {
        const res = await store.dispatch(api.endpoints.getPostById.initiate(params.postId))
        return res.data
    } catch (error) {
        console.log(error)
    }
}

export const updatePostAction = async ({ request, params }) => {
    const formData = await request.formData()
    const title = formData.get("title")
    const content = formData.get("content")
    const intent = formData.get("intent")
    // const rawTags = formData.get("tags")

    // let tagsArray = []

    // if (rawTags) {
    //     tagsArray = rawTags.split(/[\s,]+/).filter(tag => tag.trim() !== "")
    // }

    if (intent === "delete") {
        try {
            const res = await store.dispatch(api.endpoints.deletePost.initiate(params.postId)).unwrap()
            console.log(res.data)
            return redirect("/post")
        } catch (error) {
            console.log(error)
        }
    }

    const post = { title, content, postId: params.postId }

    try {
        const res = await store.dispatch(api.endpoints.updatePost.initiate(post))
        console.log(res.data, res)
        return redirect("/post")
    } catch (error) {
        console.log(error)
    }
}

const EditPost = () => {
    const post = useLoaderData()
    console.log(post)

    const tags = post.tags.join(" ")
    return (
        <div>
            <h1>Edit you Post</h1>
            <Form method="PATCH">
                <div>
                    <label htmlFor="title">Title</label>
                    <input defaultValue={post.title} type='text' name='title' />
                </div>
                <div>
                    <label htmlFor="content">Content</label>
                    <textarea name="content" rows={4} type="text" required defaultValue={post.content} />
                </div>
                <div>
                    <label htmlFor="tags">Content</label>
                    <textarea name="tags" id="tags" rows={4} type="text" placeholder='#trending #new #2026' defaultValue={post.tags} disabled />
                </div>
                <button type='submit'>update post</button>
                <button type='submit' name='intent' value='delete'>delete</button>
            </Form>
        </div>
    )
}

export default EditPost