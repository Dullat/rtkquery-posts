import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, createRoutesFromElements, RouterProvider, Route } from 'react-router-dom'
import { Provider } from 'react-redux'
import store from './app/store.js'

import RootLayout from './layouts/RootLayout.jsx'
import Login from './features/auth/Login.jsx'
import Register from './features/auth/Register.jsx'
import PostsList from './features/posts/PostsList.jsx'
import PostById from './features/posts/PostById.jsx'

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path='/' element={<RootLayout />} >
      <Route index element={<p>hi this is main page</p>} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path='/post' element={<PostsList />} />
      <Route path='/post/:postId' element={<PostById />} />
    </Route>
  )
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>,
)
