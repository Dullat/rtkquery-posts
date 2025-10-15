import { Outlet, NavLink, Link } from "react-router-dom"
import useAuthInitializer from "../services/useAuthInitializer"

const RootLayout = () => {
    useAuthInitializer()
    return (
        <div>
            <header className="flex w-full justify-between p-4 bg-amber-50">
                <h1 className="text-2xl font-bold">Notes</h1>
                <nav>
                    <ul className="flex gap-2">
                        <li>
                           <Link to="/post">Posts</Link>
                        </li>
                        <li>
                            <Link to="/post/create">Create new post</Link>
                        </li>
                    </ul>
                </nav>
            </header>

            <Outlet />
        </div>
    )
}

export default RootLayout