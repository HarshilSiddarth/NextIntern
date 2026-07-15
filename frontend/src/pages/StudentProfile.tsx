import { useEffect, useState } from 'react'
import { getUserId } from '../utils/auth'

export default function StudentProfile() {
  const [formData, setFormData] = useState({
    full_name: '',
    university: '',
    cgpa: '',
    branch: '',
    graduation_year: '',
    skills: '',
    projects: '',
    github_url: '',
    linkedin_url: '',
    resume_url: ''
  })

  const [message, setMessage] = useState('')
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [uploadingResume, setUploadingResume] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [])

  async function loadProfile() {
    const studentId = getUserId()

    const res = await fetch('/api/v1/students/me', {
      headers: {
        'x-student-id': studentId || ''
      }
    })

    const data = await res.json()

    setFormData({
      full_name: data.full_name || '',
      university: data.university || '',
      cgpa: data.cgpa || '',
      branch: data.branch || '',
      graduation_year: data.graduation_year || '',
      skills: data.skills || '',
      projects: data.projects || '',
      github_url: data.github_url || '',
      linkedin_url: data.linkedin_url || '',
      resume_url: data.resume_url || ''
    })
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const studentId = getUserId()

    try {
      const res = await fetch('/api/v1/students/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-student-id': studentId || ''
        },
        body: JSON.stringify({
          ...formData,
          cgpa: Number(formData.cgpa),
          graduation_year: Number(formData.graduation_year)
        })
      })

      if (!res.ok) {
        throw new Error('Failed to update profile')
      }

      setMessage('Profile updated successfully!')
    } catch (err) {
      setMessage('Failed to update profile')
    }
  }

  const handleResumeUpload = async () => {
    if (!resumeFile) {
      setMessage('Please select a PDF file')
      return
    }

    try {
      setUploadingResume(true)

      const formData = new FormData()
      formData.append('file', resumeFile)

      const res = await fetch('/api/v1/students/upload-resume', {
        method: 'POST',
        headers: {
          'X-Student-Id': localStorage.getItem('user_id') || '',
        },
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || 'Upload failed')
      }

      setFormData((prev: any) => ({
        ...prev,
        resume_url: data.resume_url,
      }))

      setMessage('Resume uploaded successfully')
      setResumeFile(null)
    } catch (err: any) {
      setMessage(err.message || 'Failed to upload resume')
    } finally {
      setUploadingResume(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow">
        <h1 className="text-3xl font-bold mb-6">
          Student Profile
        </h1>

        {message && (
          <div className="mb-4 p-3 bg-blue-100 rounded">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            type="text"
            name="full_name"
            placeholder="Full Name"
            value={formData.full_name}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <input
            type="text"
            name="university"
            placeholder="University"
            value={formData.university}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <input
            type="number"
            step="0.1"
            name="cgpa"
            placeholder="CGPA"
            value={formData.cgpa}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <input
            type="text"
            name="branch"
            placeholder="Branch"
            value={formData.branch}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <input
            type="number"
            name="graduation_year"
            placeholder="Graduation Year"
            value={formData.graduation_year}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <textarea
            name="skills"
            placeholder="Skills"
            value={formData.skills}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <textarea
            name="projects"
            placeholder="Projects"
            value={formData.projects}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <input
            type="text"
            name="github_url"
            placeholder="GitHub URL"
            value={formData.github_url}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <input
            type="text"
            name="linkedin_url"
            placeholder="LinkedIn URL"
            value={formData.linkedin_url}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />

          <div className="space-y-3">
            <label className="block font-semibold text-gray-700">
              Resume (PDF)
            </label>

            <input
              type="file"
              accept=".pdf"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setResumeFile(e.target.files[0])
                }
              }}
              className="w-full border rounded-lg p-3"
            />

            <button
              type="button"
              onClick={handleResumeUpload}
              disabled={uploadingResume}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg disabled:bg-blue-400"
            >
              {uploadingResume ? 'Uploading...' : 'Upload Resume'}
            </button>

            {formData.resume_url && (
              <a
                href={`http://localhost:8000${formData.resume_url}`}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 underline block"
              >
                View Uploaded Resume
              </a>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded"
          >
            Save Profile
          </button>
        </form>
      </div>
    </div>
  )
}
