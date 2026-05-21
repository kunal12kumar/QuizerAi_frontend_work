import { apiClient, BASE_URL, getToken } from "./client"

export const aiApi = {
  generateQuiz: (topic, numQuestions = 10, difficulty = "medium") =>
    apiClient.post(
      `/api/v1/ai/quiz/generate?topic=${encodeURIComponent(topic)}&num_questions=${numQuestions}&difficulty=${difficulty}`
    ),

  evaluateAnswer: (question, answer) =>
    apiClient.post(
      `/api/v1/ai/quiz/evaluate?question=${encodeURIComponent(question)}&answer=${encodeURIComponent(answer)}`
    ),

  summarizeContent: (content) =>
    apiClient.post(`/api/v1/ai/content/summarize?content=${encodeURIComponent(content)}`),

  streamTutor: (message, onChunk, onDone) => {
    const token = getToken()
    const url = `${BASE_URL}/api/v1/ai/tutor/stream?message=${encodeURIComponent(message)}`
    const es = new EventSource(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    es.onmessage = (e) => {
      if (e.data === "[DONE]") {
        es.close()
        onDone?.()
      } else {
        onChunk(e.data)
      }
    }
    es.onerror = () => {
      es.close()
      onDone?.()
    }
    return () => es.close()
  },
}
