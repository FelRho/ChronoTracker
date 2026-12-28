import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Toast, createToaster } from '@skeletonlabs/skeleton-react'
import { LoaderCircle, LogIn, Watch, X } from 'lucide-react'
import { supabase } from '../utils/supabase'

const USERNAME_STORAGE_KEY = 'chronotracker_username'

const toaster = createToaster({
  placement: 'top-end',
})

export function meta() {
  return [{ title: 'Login · ChronoTracker' }]
}

export default function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = username.trim()
    if (!trimmed) {
      toaster.error({
        title: 'Username required',
        description: 'Please enter your username to continue.',
      })
      return
    }

    setIsSubmitting(true)
    try {
      const { data, error } = await supabase
        .from('users')
        .select('username')
        .eq('username', trimmed)
        .maybeSingle()

      if (error) {
        toaster.error({
          title: 'Login failed',
          description: error.message,
        })
        return
      }

      if (!data) {
        toaster.error({
          title: 'User not found',
          description: `No account found for "${trimmed}".`,
        })
        return
      }

      // Persist the matched canonical username for lightweight client-side sessions.
      localStorage.setItem(USERNAME_STORAGE_KEY, data.username)
      navigate('/home')
    } catch (err) {
      toaster.error({
        title: 'Login failed',
        description: err instanceof Error ? err.message : 'An unexpected error occurred.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="card preset-filled-surface-100-900 border border-surface-200-800 w-full max-w-sm space-y-6 p-6 shadow-xl">
        <header className="flex flex-col items-center gap-2 text-center">
          <div className="preset-filled-primary-500 flex size-12 items-center justify-center rounded-full">
            <Watch className="size-6" />
          </div>
          <h1 className="h3 font-bold">ChronoTracker</h1>
          <p className="text-surface-600-400 text-sm">
            Enter your username to access your collection.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="label">
            <span className="label-text">Username</span>
            <input
              type="text"
              className="input"
              placeholder="e.g. horology_fan"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              disabled={isSubmitting}
            />
          </label>

          <button
            type="submit"
            className="btn preset-filled-primary-500 w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                <span>Checking...</span>
              </>
            ) : (
              <>
                <LogIn className="size-4" />
                <span>Login</span>
              </>
            )}
          </button>
        </form>
      </div>

      <Toast.Group toaster={toaster}>
        {(toast) => (
          <Toast toast={toast} key={toast.id} className="preset-filled-error-500 shadow-lg">
            <Toast.Message>
              <Toast.Title>{toast.title}</Toast.Title>
              {toast.description && (
                <Toast.Description>{toast.description}</Toast.Description>
              )}
            </Toast.Message>
            <Toast.CloseTrigger aria-label="Dismiss notification">
              <X className="size-4" />
            </Toast.CloseTrigger>
          </Toast>
        )}
      </Toast.Group>
    </main>
  )
}
