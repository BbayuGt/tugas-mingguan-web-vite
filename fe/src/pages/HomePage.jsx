import { useState, useEffect, useCallback } from 'react'
import Header from '../components/Header'
import MainContent from '../components/MainContent'
import MessageControl from '../components/MessageControl'
import WriteMessageForm from '../components/WriteMessageForm'
import Footer from '../components/Footer'
import { createMessage, fetchMessages } from '../api/messagesApi'

const FALLBACK_MESSAGES = ['A bottle wash on the shore near you...']

export default function HomePage() {
  const [messages, setMessages] = useState(FALLBACK_MESSAGES)
  const [messageIndex, setMessageIndex] = useState(0)
  const [isFormOpen, setIsFormOpen] = useState(true)

  useEffect(() => {
    let isMounted = true

    fetchMessages('Approved')
      .then((data) => {
        if (!isMounted) return
        if (Array.isArray(data) && data.length > 0) {
          setMessages(data.map((item) => item.message))
          setMessageIndex(0)
        }
      })
      .catch(() => {
        // Pertahankan fallback message jika backend belum aktif
      })

    return () => {
      isMounted = false
    }
  }, [])

  const handleNextMessage = useCallback(() => {
    setMessageIndex((prev) => (prev + 1) % messages.length)
  }, [messages.length])

  const handleToggleForm = useCallback(() => {
    setIsFormOpen((prev) => !prev)
  }, [])

  const handleSubmit = useCallback(async (text) => {
    await createMessage({
      message: text,
      source: '127.0.0.1',
      isAnonymous: true,
    })
  }, [])

  return (
    <div className="shore-app">
      <Header />
      <main>
        <MainContent
          message={messages[messageIndex]}
          onNextMessage={handleNextMessage}
        />
        <MessageControl
          isFormOpen={isFormOpen}
          onToggleForm={handleToggleForm}
        />
        <WriteMessageForm
          isVisible={isFormOpen}
          onSubmitMessage={handleSubmit}
        />
      </main>
      <Footer />
    </div>
  )
}
