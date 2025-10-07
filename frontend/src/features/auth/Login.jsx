import React, { useState } from 'react'
import { useLoginMutation } from './authApi'
import { useDispatch } from 'react-redux'
import { setCredentials } from './authSlice'
import { useNavigate } from 'react-router-dom'

const Login = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    const [login, { isLoading }] = useLoginMutation()

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            const res = await login({ email, password })
            dispatch(setCredentials({ user: res.data.user, accessToken: res.data.accessToken }))
            navigate("/post")
        } catch (error) {
            console.log(error)
        }

    }
    return (
        <div>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="email">email</label>
                    <input onChange={(e) => setEmail(e.target.value)} value={email} />
                </div>
                <div>
                    <label htmlFor="passwird">password</label>
                    <input onChange={(e) => setPassword(e.target.value)} value={(password)} />
                </div>
                <button type='submit'>
                    {
                        isLoading ? "Logging in..." : "Log-in"
                    }
                </button>
            </form>
        </div>
    )
}

export default Login