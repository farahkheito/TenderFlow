import AuthCard from '../features/auth/component/AuthCard';

export default function LoginPage({ onLoginSuccess }) {
  return (
    <div style={{ 
      backgroundColor: '#0F172A', 
      width: '100vw',
      height: '100vh', 
      minHeight: '100vh',
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      margin: 0, 
      padding: 0,
      position: 'relative',
      overflow: 'hidden'
    }}>
      <AuthCard onLoginSuccess={onLoginSuccess} />
    </div>
  );
}
