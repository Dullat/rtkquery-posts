import { Outlet, NavLink } from "react-router-dom"

const RootLayout = () => {
    return (
        <div>
            <header>
                <h1>Notes</h1>
                <nav>
                    <ul>
                        <li>
                            home
                        </li>
                        <li>
                            users
                        </li>
                    </ul>
                </nav>
            </header>

            <Outlet />
        </div>
    )
}

export default RootLayout