import { useState } from 'react'

export default function PostInternship() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration_months: '',
    stipend: '',
    min_cgpa: '',
    location: '',
    skills_required: ''
  })

  const [message, setMessage] = useState('')

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const companyId = localStorage.getItem('user_id')

    try {
      const res = await fetch('/api/v1/internships/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-company-id': companyId || ''
        },
        body: JSON.stringify({
          ...formData,
          duration_months: Number(formData.duration_months),
          stipend: Number(formData.stipend),
          min_cgpa: Number(formData.min_cgpa)
        })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || 'Failed to post internship')
      }

      setMessage('Internship posted successfully!')

      setFormData({
        title: '',
        description: '',
        duration_months: '',
        stipend: '',
        min_cgpa: '',
        location: '',
        skills_required: ''
      })
    } catch (err: any) {
      setMessage(err.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow">
        <h1 className="text-3xl font-bold mb-6">Post Internship</h1>

        {message && (
          <div className="mb-4 p-3 bg-blue-100 text-blue-700 rounded">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="title"
            placeholder="Internship Title"
            value={formData.title}
            onChange={handleChange}
            className="w-full border p-3 rounded"
            required
          />

          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <input
            type="number"
            name="duration_months"
            placeholder="Duration (Months)"
            value={formData.duration_months}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <input
            type="number"
            name="stipend"
            placeholder="Stipend"
            value={formData.stipend}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <input
            type="number"
            step="0.1"
            name="min_cgpa"
            placeholder="Minimum CGPA"
            value={formData.min_cgpa}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <input
            type="text"
            name="location"
            placeholder="Location"
            value={formData.location}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <input
            type="text"
            name="skills_required"
            placeholder="Required Skills"
            value={formData.skills_required}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700"
          >
            Post Internship
          </button>
        </form>
      </div>
    </div>
  )
}
