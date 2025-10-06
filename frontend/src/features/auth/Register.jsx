import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import { setCredentials } from './authSlice'
import { useRegisterMutation } from './authApiSlice'

const Register = () => {
    const [firstname, setFirstname] = useState('')
    const [lastname, setLastname] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    const dispatch = useDispatch()
    const [register, { isLoading }] = useRegisterMutation()

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            const res = await register({ firstname, lastname, email, password })
            dispatch(setCredentials({ user: res.data.user, accessToken: res.data.accessToken }))
        } catch (error) {
            console.log(error)
        }
    }
    return (
        <div>
            <form onSubmit={handleSubmit} >
                <div>
                    <label htmlFor="firstname">First Name</label>
                    <input onChange={e => setFirstname(e => e.target.value)} value={firstname} />
                </div>
                <div>
                    <label htmlFor="lastname">Last Name</label>
                    <input onChange={e => setLastname(e => e.target.value)} value={lastname} />
                </div>
                <div>
                    <label htmlFor="email">Email</label>
                    <input onChange={e => setEmail(e => e.target.value)} value={email} />
                </div>
                <div>
                    <label htmlFor="password">Password</label>
                    <input onChange={e => setPassword(e => e.target.value)} value={password} />
                </div>
                <button type='submit' >{
                    isLoading ? "Working..." : "Register"
                }</button>
            </form>
        </div>
    )
}

export default Register