import { Toaster } from 'react-hot-toast'
import AppRoutes from './routes/AppRoutes'


function App() {
  return (
    <>

    
      <AppRoutes />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            fontSize: '14px',
            borderRadius: '10px',
            padding: '12px 16px',
            color: '#334155'
          },
          success: {
            iconTheme: {
              primary: '#059669',
              secondary: '#ffffff'
            }
          }
        }}
      />
    </>
  )
}

export default App