import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../utils/api'
import { getUserType, getUserId, clearSession } from '../utils/auth'

type Internship = {
  internship_id: number
  title: string
  description?: string
  stipend?: number
  duration_months?: number
  min_cgpa?: number
  vacancies?: number
  is_active?: boolean
  company?: { name: string }
}

type Applicant = {
  application_id: number
  student_id: number
  student_name?: string
  student_email?: string
  cgpa?: number
  skills?: string
  branch?: string
  university?: string
  linkedin_url?: string
  github_url?: string
  resume_url?: string
  status: string
  applied_at?: string
  resume_score?: number
}

export default function CompanyDashboard() {
  const navigate = useNavigate()
  const userType = getUserType()
  const userId = getUserId()
  
  const [tab, setTab] = useState<'post' | 'internships' | 'applicants'>('internships')
  const [internships, setInternships] = useState<Internship[]>([])
  const [applicants, setApplicants] = useState<Applicant[]>([])
  const [selectedInternship, setSelectedInternship] = useState<Internship | null>(null)
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<string | null>(null)
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [submitting, setSubmitting] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration_months: '',
    stipend: '',
    min_cgpa: '',
    vacancies: '',
  })

  useEffect(() => {
    if (!userType || !userId) {
      clearSession()
      navigate('/login')
      return
    }
    
    if (userType !== 'company') {
      navigate('/student/dashboard')
      return
    }
    
    loadInternships()
  }, [userType, userId, navigate])

  async function loadInternships() {
    setLoading(true)
    try {
      const res = await apiFetch('/api/v1/internships/company/my', { method: 'GET' })
      if (res) {
        setInternships(res)
        if (res.length > 0) {
          setSelectedInternship(res[0])
          await loadApplicants(res[0].internship_id)
        }
      }
    } catch (err: any) {
      console.error('Failed to load internships:', err)
    } finally {
      setLoading(false)
    }
  }

  async function loadApplicants(internshipId: number) {
    try {
      const res = await apiFetch(`/api/v1/applications/internship/${internshipId}/applicants`, { method: 'GET' })
      if (res) {
        const rankedApplicants = res
          .map((applicant: Applicant) => ({
            ...applicant,
            resume_score: calculateResumeScore(
              applicant,
              selectedInternship
            ),
          }))
          .sort(
            (a: Applicant, b: Applicant) =>
              (b.resume_score || 0) - (a.resume_score || 0)
          )

        setApplicants(rankedApplicants)
      }
    } catch (err: any) {
      console.error('Failed to load applicants:', err)
    }
  }

  async function handlePostInternship(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setMessage(null)

    try {
      const payload = {
        title: formData.title,
        description: formData.description || undefined,
        duration_months: formData.duration_months ? parseInt(formData.duration_months) : undefined,
        stipend: formData.stipend ? parseFloat(formData.stipend) : undefined,
        min_cgpa: formData.min_cgpa ? parseFloat(formData.min_cgpa) : undefined,
        vacancies: formData.vacancies ? parseInt(formData.vacancies) : 1,
      }

      await apiFetch('/api/v1/internships/', {
        method: 'POST',
        body: JSON.stringify(payload)
      })

      setMessage('✓ Internship posted successfully!')
      setMessageType('success')
      setFormData({ title: '', description: '', duration_months: '', stipend: '', min_cgpa: '', vacancies: '' })
      await loadInternships()
    } catch (err: any) {
      setMessage(err.message || 'Failed to post internship')
      setMessageType('error')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleUpdateApplicationStatus(applicationId: number, newStatus: 'selected' | 'rejected') {
    try {
      await apiFetch(`/api/v1/applications/${applicationId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      })

      setMessage(`✓ Application status updated to ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`)
      setMessageType('success')
      if (selectedInternship) {
        await loadApplicants(selectedInternship.internship_id)
      }
    } catch (err: any) {
      setMessage(err.message || 'Failed to update status')
      setMessageType('error')
    }
  }

  async function handleSelectInternship(internship: Internship) {
    setTab('applicants')
    setSelectedInternship(internship)
    setSelectedApplicant(null)
    await loadApplicants(internship.internship_id)
  }

  const calculateResumeScore = (
    applicant: Applicant,
    internship: Internship | null
  ) => {
    if (!internship) return 0

    let score = 0

    // CGPA scoring
    if (
      applicant.cgpa &&
      internship.min_cgpa &&
      applicant.cgpa >= internship.min_cgpa
    ) {
      score += 35
    }

    // Skills scoring
    const applicantSkills =
      applicant.skills
        ?.toLowerCase()
        .split(',')
        .map((s) => s.trim()) || []

    const internshipSkills =
      internship.description
        ?.toLowerCase()
        .split(/[ ,.\n]+/)
        .filter((word) => word.length > 2) || []

    const matchedSkills = applicantSkills.filter((skill) =>
      internshipSkills.includes(skill)
    )

    score += matchedSkills.length * 15

    // University bonus
    if (applicant.university) {
      score += 10
    }

    // GitHub bonus
    if (applicant.github_url) {
      score += 10
    }

    // LinkedIn bonus
    if (applicant.linkedin_url) {
      score += 10
    }

    return Math.min(Math.round(score), 100)
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'selected':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2">Company Dashboard</h1>
            <p className="text-purple-100">Post internships, review applicants, and manage your hiring pipeline</p>
          </div>
          <button
            onClick={() => {
              clearSession()
              navigate('/login')
            }}
            className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-semibold transition"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Message Alert */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg border ${messageType === 'success' ? 'bg-green-50 text-green-800 border-green-200' : 'bg-red-50 text-red-800 border-red-200'}`}>
            {message}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          <button
            onClick={() => setTab('internships')}
            className={`px-6 py-3 font-semibold border-b-2 transition ${
              tab === 'internships'
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            📋 My Internships ({internships.length})
          </button>
          <button
            onClick={() => setTab('applicants')}
            className={`px-6 py-3 font-semibold border-b-2 transition ${
              tab === 'applicants'
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            👥 Applicants ({applicants.length})
          </button>
          <button
            onClick={() => setTab('post')}
            className={`px-6 py-3 font-semibold border-b-2 transition ${
              tab === 'post'
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            ➕ Post New
          </button>
        </div>

        {/* Post Internship Tab */}
        {tab === 'post' && (
          <div className="bg-white rounded-lg shadow-sm p-8 border border-gray-200">
            <h2 className="text-2xl font-bold mb-6">Post New Internship</h2>
            <form onSubmit={handlePostInternship}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Internship Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Software Engineer Intern"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Stipend (₹)</label>
                  <input
                    type="number"
                    value={formData.stipend}
                    onChange={(e) => setFormData({ ...formData, stipend: e.target.value })}
                    placeholder="e.g., 50000"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the internship role and responsibilities..."
                  rows={5}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Duration (months)</label>
                  <input
                    type="number"
                    value={formData.duration_months}
                    onChange={(e) => setFormData({ ...formData, duration_months: e.target.value })}
                    placeholder="e.g., 3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Minimum CGPA</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.min_cgpa}
                    onChange={(e) => setFormData({ ...formData, min_cgpa: e.target.value })}
                    placeholder="e.g., 3.5"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Vacancies</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.vacancies}
                    onChange={(e) => setFormData({ ...formData, vacancies: e.target.value })}
                    placeholder="e.g., 5"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-8 w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-semibold py-3 rounded-lg transition"
              >
                {submitting ? 'Posting...' : 'Post Internship'}
              </button>
            </form>
          </div>
        )}

        {/* My Internships Tab */}
        {tab === 'internships' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold mb-6">My Internships</h2>
              {internships.length === 0 ? (
                <div className="bg-white rounded-lg p-8 text-center text-gray-600 border border-gray-200">
                  <p className="mb-4">You haven't posted any internships yet</p>
                  <button
                    onClick={() => setTab('post')}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-semibold"
                  >
                    Post Your First Internship
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {internships.map(internship => (
                    <div
                      key={internship.internship_id}
                      onClick={() => handleSelectInternship(internship)}
                      className={`bg-white rounded-lg p-6 border-2 cursor-pointer transition ${
                        selectedInternship?.internship_id === internship.internship_id
                          ? 'border-purple-600 bg-purple-50'
                          : 'border-gray-200 hover:border-purple-300'
                      }`}
                    >
                      <h3 className="text-lg font-bold text-gray-900">{internship.title}</h3>
                      <p className="text-gray-600 text-sm mt-1">Stipend: ₹{internship.stipend?.toLocaleString() || 'N/A'} | Duration: {internship.duration_months} months</p>
                      <div className="mt-3 text-sm text-purple-600 font-semibold">
                        {applicants.length} Applicants • View →
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Internship Details */}
            {selectedInternship && (
              <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 h-fit">
                <h3 className="text-xl font-bold mb-4">{selectedInternship.title}</h3>
                {selectedInternship.description && (
                  <p className="text-gray-600 text-sm mb-4">{selectedInternship.description}</p>
                )}
                <div className="space-y-3 text-sm">
                  <div><strong>Stipend:</strong> ₹{selectedInternship.stipend?.toLocaleString()}</div>
                  <div><strong>Duration:</strong> {selectedInternship.duration_months} months</div>
                  <div><strong>Min CGPA:</strong> {selectedInternship.min_cgpa || 'No requirement'}</div>
                  <div><strong>Applicants:</strong> {applicants.length}</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Applicants Tab */}
        {tab === 'applicants' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Applicants List */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold mb-6">
                {selectedInternship ? `Applicants for ${selectedInternship.title}` : 'Select an internship'}
              </h2>
              {!selectedInternship ? (
                <div className="bg-white rounded-lg p-8 text-center text-gray-600 border border-gray-200">
                  Please select an internship from the list to view applicants
                </div>
              ) : applicants.length === 0 ? (
                <div className="bg-white rounded-lg p-8 text-center text-gray-600 border border-gray-200">
                  No applicants yet for this internship
                </div>
              ) : (
                <div className="space-y-4">
                  {applicants.map(applicant => (
                    <div
                      key={applicant.application_id}
                      onClick={() => setSelectedApplicant(applicant)}
                      className={`rounded-lg p-6 border-2 cursor-pointer transition ${
                        applicant.resume_score && applicant.resume_score >= 80
                          ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300'
                          : 'bg-white border-gray-200 hover:border-purple-300'
                      } ${
                        selectedApplicant?.application_id === applicant.application_id
                          ? 'border-purple-600 bg-purple-50'
                          : ''
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">{applicant.student_name}</h3>
                          {applicant.resume_score && applicant.resume_score >= 80 && (
                            <div className="text-xs font-bold text-orange-600 mt-1">
                              ⭐ Top Candidate
                            </div>
                          )}
                          <p className="text-gray-600 text-sm">{applicant.student_email}</p>
                          <div className="mt-2 flex gap-2">
                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">CGPA: {applicant.cgpa}</span>
                            {applicant.skills && <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">{applicant.skills?.split(',')[0]}</span>}
                            {applicant.resume_score != null && (
                              <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded font-semibold">
                                {applicant.resume_score}% Match
                              </span>
                            )}
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(applicant.status)}`}>
                          {applicant.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Applicant Details */}
            {selectedApplicant && (
              <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 h-fit">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full mx-auto mb-4"></div>
                  <h3 className="text-xl font-bold">{selectedApplicant.student_name}</h3>
                  <p className="text-gray-600 text-sm">{selectedApplicant.student_email}</p>
                </div>

                <div className="space-y-4 text-sm border-t pt-4">
                  <div><strong>CGPA:</strong> {selectedApplicant.cgpa}</div>
                  {selectedApplicant.branch && <div><strong>Branch:</strong> {selectedApplicant.branch}</div>}
                  {selectedApplicant.university && <div><strong>University:</strong> {selectedApplicant.university}</div>}
                  {selectedApplicant.skills && <div><strong>Skills:</strong> {selectedApplicant.skills}</div>}
                  {selectedApplicant.applied_at && <div><strong>Applied:</strong> {new Date(selectedApplicant.applied_at).toLocaleDateString()}</div>}
                </div>

                <div className="mt-4 space-y-2 border-t pt-4">
                  {selectedApplicant.linkedin_url && (
                    <a href={selectedApplicant.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm block">
                      LinkedIn Profile →
                    </a>
                  )}
                  {selectedApplicant.github_url && (
                    <a href={selectedApplicant.github_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm block">
                      GitHub Profile →
                    </a>
                  )}
                  {selectedApplicant.resume_url && (
                    <a
                      href={`http://localhost:8000${selectedApplicant.resume_url}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg mt-3"
                    >
                      View Resume
                    </a>
                  )}
                </div>

                {selectedApplicant.status?.toLowerCase() === 'applied' && (
                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={() => handleUpdateApplicationStatus(selectedApplicant.application_id, 'selected')}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg transition"
                    >
                      ✓ Accept
                    </button>
                    <button
                      onClick={() => handleUpdateApplicationStatus(selectedApplicant.application_id, 'rejected')}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg transition"
                    >
                      ✗ Reject
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
