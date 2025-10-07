import React, { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { setCredentials, logOut } from '../features/auth/authSlice'
import { useRefreshMutation } from '../features/auth/authApi'

const useAuthInitializer = () => {
    const [refresh] = useRefreshMutation()
    const dispatch = useDispatch()

    useEffect(() => {
        const init = async () => {
            try {
                const res = await refresh().unwrap()
                console.log(res)
                dispatch(setCredentials({user: res.user, accessToken: res.accessToken}))
            } catch (error) {
                console.log(error)
            }
        }
        init()
    }, [dispatch, refresh])
}

export default useAuthInitializer