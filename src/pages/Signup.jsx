import { useCallback, useState } from 'react'
import AuthShell from '../components/AuthShell.jsx'
import RegisterForm from '../components/RegisterForm.jsx'

export default function Signup() {
  const [sync, setSync] = useState({ progress: 0, submitting: false })
  const handleSyncChange = useCallback((next) => setSync(next), [])

  return (
    <AuthShell
      mode="signup"
      eyebrow="SIGN UP"
      title="Spin up your"
      accentTitle="machine."
      subtitle="A full Linux dev environment, in your browser."
      statusLabel="WORKSPACE PROVISIONING"
      progress={sync.progress}
      submitting={sync.submitting}
    >
      <RegisterForm onSyncChange={handleSyncChange} />
    </AuthShell>
  )
}
