import { Link } from 'react-router'

export function meta() {
  return [{ title: 'frontend' }]
}

export default function Home() {
  return (
    <main className="space-y-4 p-4">
      <h1>Hello World</h1>
      <Link to="/wishlist" className="btn preset-filled-primary-500">
        Go to Wishlist
      </Link>
    </main>
  )
}
