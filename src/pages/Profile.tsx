import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FiCalendar, FiMail, FiShield, FiEdit3, FiArrowLeft, FiSave } from 'react-icons/fi'

export default function Profile() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isEditMode = location.pathname === '/profile/edit'

  const [formData, setFormData] = useState({
    fullName: user?.user_metadata?.full_name || 'User',
    email: user?.email || 'No email linked',
  })

  const fullName = user?.user_metadata?.full_name || 'User'
  const email = user?.email || 'No email linked'
  const memberSince = user?.created_at ? new Date(user.created_at).toLocaleDateString('en', { month: 'long', year: 'numeric' }) : 'Recently joined'
  const plan = user?.user_metadata?.plan || 'Free Plan'

  useEffect(() => {
    setFormData({
      fullName: user?.user_metadata?.full_name || 'User',
      email: user?.email || 'No email linked',
    })
  }, [user])

  const handleSave = (event) => {
    event.preventDefault()
    navigate('/profile')
  }

  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <div className="flex items-center gap-3">
          <Link to={isEditMode ? '/profile' : '/dashboard'} className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground/70 transition-colors hover:bg-muted">
            <FiArrowLeft size={18} />
          </Link>
          <div>
            <p className="text-sm font-medium text-primary">Profile</p>
            <h1 className="text-2xl font-semibold text-foreground">Your account overview</h1>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-2xl font-bold text-white">
                {(fullName || email || 'U').charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-semibold text-foreground">{fullName}</h2>
                <p className="mt-1 text-sm text-foreground/60">{email}</p>
              </div>
            </div>
            {isEditMode ? (
              <button
                type="submit"
                form="profile-form"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary/90"
              >
                <FiSave size={16} />
                Save
              </button>
            ) : (
              <button
                onClick={() => navigate('/profile/edit')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                <FiEdit3 size={16} />
                Edit Profile
              </button>
            )}
          </div>

          {isEditMode ? (
            <form id="profile-form" onSubmit={handleSave} className="mt-8 space-y-4">
              <div className="rounded-xl border border-border bg-background/70 p-4">
                <label className="text-sm font-medium text-foreground" htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(event) => setFormData((current) => ({ ...current, fullName: event.target.value }))}
                  className="mt-2 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>
              <div className="rounded-xl border border-border bg-background/70 p-4">
                <label className="text-sm font-medium text-foreground" htmlFor="email">Email</label>
                <input
                  id="email"
                  value={formData.email}
                  onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
                  className="mt-2 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>
            </form>
          ) : (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-border bg-background/70 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <FiShield size={16} className="text-primary" />
                  Plan
                </div>
                <p className="mt-2 text-sm text-foreground/60">{plan}</p>
              </div>
              <div className="rounded-xl border border-border bg-background/70 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <FiMail size={16} className="text-primary" />
                  Email
                </div>
                <p className="mt-2 text-sm text-foreground/60">{email}</p>
              </div>
              <div className="rounded-xl border border-border bg-background/70 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <FiCalendar size={16} className="text-primary" />
                  Member Since
                </div>
                <p className="mt-2 text-sm text-foreground/60">{memberSince}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
