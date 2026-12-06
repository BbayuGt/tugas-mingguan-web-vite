import { memo, useState } from 'react'
import { validateMessage } from '../utils/messageUtils'

export default memo(function WriteMessageForm({ onSubmitMessage, isVisible = true }) {
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState(null)

  if (!isVisible) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return

    const result = validateMessage(text)
    if (!result.valid) {
      setError(result.error)
      return
    }

    setSubmitting(true)
    setError(null)
    setSubmitted(false)

    try {
      if (onSubmitMessage) {
        await onSubmitMessage(result.cleaned)
      }
      setText('')
      setSubmitted(true)
      setTimeout(() => setSubmitted(false), 3000)
    } catch (err) {
      setError(err.message || 'Gagal mengirim pesan ke server')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div id="write" className="flex flex-col max-w-md mx-auto w-full my-4">
      <textarea
        name="Message"
        id="msg"
        cols="30"
        rows="5"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type your message into the bottle..."
        className="w-full border border-gray-300 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
      />
      <button
        type="button"
        disabled={submitting}
        onClick={handleSubmit}
        className="btn bg-blue-100 rounded shadow hover:bg-blue-200 disabled:opacity-50 cursor-pointer py-2 font-medium"
      >
        {submitting ? 'Sending...' : 'Submit'}
      </button>
      {submitted && (
        <p className="text-sm text-green-700 text-center mt-2">
          Your message has been cast into the sea!
        </p>
      )}
      {error && (
        <p className="text-sm text-red-600 text-center mt-2">{error}</p>
      )}
    </div>
  )
})
