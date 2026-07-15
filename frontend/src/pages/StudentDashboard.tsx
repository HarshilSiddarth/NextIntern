import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiFetch } from '../utils/api'
import { getUserType, getUserId, clearSession } from '../utils/auth'

type Internship = {
  internship_id: number
  title: string
  description?: string
  stipend?: number
  duration_months?: number
  min_cgpa?: number
  skills_required?: string
  location?: string
  vacancies?: number
  is_active?: boolean
  company?: {
    company_id: number
    name: string
    email: string
    description?: string
  }
}

type Application = {
  application_id: number
  student_id: number
  internship_id: number
  status: string
  applied_at?: string
  internship?: Internship
}

type StudentProfile = {
  cgpa?: number
  skills?: string
}

export default function StudentDashboard() {
  const navigate = useNavigate()
  const userType = getUserType()
  const userId = getUserId()
  
  const [tab, setTab] = useState<'available' | 'my-applications'>('available')
  const [internships, setInternships] = useState<Internship[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<string | null>(null)
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [applyingId, setApplyingId] = useState<number | null>(null)
  const [appliedInternships, setAppliedInternships] = useState<number[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [minStipend, setMinStipend] = useState('')
  const [maxDuration, setMaxDuration] = useState('')
  const [eligibleOnly, setEligibleOnly] = useState(false)
  const [sortBy, setSortBy] = useState('latest')
  
  useEffect(() => {
    if (!userType || !userId) {
      clearSession()
      navigate('/login')
      return
    }
    
    if (userType !== 'student') {
      navigate('/company/dashboard')
      return
    }
    
    loadData()
  }, [userType, userId, navigate])


useEffect(() => {
  const handleFocus = () => {
    fetchProfile()
  }

  window.addEventListener("focus", handleFocus)
  return () => window.removeEventListener("focus", handleFocus)
}, [])

async function fetchProfile() {
  try {
    const profileRes = await apiFetch('/api/v1/students/me', { method: 'GET' })
    if (profileRes) {
      setStudentProfile(profileRes)
    }
  } catch (err) {
    console.error("Failed to fetch profile", err)
  }
}

  async function loadData() {
    setLoading(true)
    try {
      // Load all internships
      const internshipsData = await apiFetch('/api/v1/internships/')
      if (internshipsData) {
        setInternships(internshipsData)
      }

      // Load student's applications
      const appsRes = await apiFetch('/api/v1/applications/me', { method: 'GET' })
      if (appsRes) {
        setApplications(appsRes)
        const appliedIds = appsRes.map((app: any) => app.internship_id)
        setAppliedInternships(appliedIds)
      }

      // Load student profile
      await fetchProfile()
    } catch (err: any) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleApply(internship: Internship) {
    if (!studentProfile || studentProfile.cgpa == null) {
      setMessage('Please complete your profile (CGPA required)')
      setMessageType('error')
      return
    }

    if (internship.min_cgpa && studentProfile?.cgpa && studentProfile.cgpa < internship.min_cgpa) {
      setMessage(`Your CGPA (${studentProfile.cgpa}) is below the minimum required (${internship.min_cgpa})`)
      setMessageType('error')
      return
    }

    setApplyingId(internship.internship_id)
    setMessage(null)

    try {
      await apiFetch('/api/v1/applications/', {
        method: 'POST',
        body: JSON.stringify({ internship_id: internship.internship_id })
      })
      setMessage('✓ Application submitted successfully!')
      setMessageType('success')
      await loadData()
      setAppliedInternships(prev => [
  ...prev,
  internship.internship_id
])
    } catch (err: any) {
      setMessage(err.message || 'Failed to apply')
      setMessageType('error')
    } finally {
      setApplyingId(null)
    }
  }

  const hasApplied = (internshipId: number) => {
    return applications.some(app => app.internship_id === internshipId)
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'selected':
        return 'bg-green-100 text-green-800 border-green-300'
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-300'
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
    }
  }

  const SKILL_WEIGHTS: Record<string, number> = {
    python: 25,
    react: 20,
    fastapi: 25,
    docker: 20,
    postgresql: 15,
    javascript: 15,
    typescript: 15,
    nodejs: 20,
    machinelearning: 30,
    tensorflow: 25,
    aws: 20,
    kubernetes: 20,
    sql: 15,
    git: 10,
  }

  const getRecommendationScore = (internship: Internship) => {
    let score = 0

    const studentSkills =
      studentProfile?.skills
        ?.toLowerCase()
        .split(',')
        .map((s) => s.trim()) || []

    const internshipSkills =
      internship.skills_required
        ?.toLowerCase()
        .split(',')
        .map((s) => s.trim()) || []

    // Weighted skill scoring
    internshipSkills.forEach((skill) => {
      if (studentSkills.includes(skill)) {
        score += SKILL_WEIGHTS[skill] || 10
      }
    })

    // CGPA eligibility
    if (
      !internship.min_cgpa ||
      (studentProfile?.cgpa != null &&
        studentProfile.cgpa >= internship.min_cgpa)
    ) {
      score += 20
    }

    // Stipend bonus
    if (internship.stipend) {
      score += internship.stipend / 2000
    }

    return Math.min(Math.round(score), 100)
  }

  const getSkillGap = (internship: Internship) => {
    const studentSkills =
      studentProfile?.skills
        ?.toLowerCase()
        .split(',')
        .map((s) => s.trim()) || []

    const internshipSkills =
      internship.skills_required
        ?.toLowerCase()
        .split(',')
        .map((s) => s.trim()) || []

    return internshipSkills.filter(
      (skill) => !studentSkills.includes(skill)
    )
  }

  const getCareerFit = (internship: Internship) => {
    const title = internship.title.toLowerCase()

    if (title.includes('backend') || title.includes('api')) {
      return 'Strong Backend Engineering Match'
    }

    if (title.includes('frontend') || title.includes('react')) {
      return 'Strong Frontend Engineering Match'
    }

    if (title.includes('machine learning') || title.includes('ai')) {
      return 'Strong AI/ML Match'
    }

    return 'Good General Engineering Match'
  }

  const filteredInternships = internships
    .filter((internship) => {
      const search = searchTerm.toLowerCase()

      const matchesSearch =
        internship.title?.toLowerCase().includes(search) ||
        internship.company?.name?.toLowerCase().includes(search) ||
        internship.description?.toLowerCase().includes(search)

      const matchesStipend =
        !minStipend ||
        (internship.stipend && internship.stipend >= Number(minStipend))

      const matchesDuration =
        !maxDuration ||
        (internship.duration_months &&
          internship.duration_months <= Number(maxDuration))

      const matchesEligibility =
        !eligibleOnly ||
        !internship.min_cgpa ||
        (studentProfile?.cgpa != null &&
          studentProfile.cgpa >= internship.min_cgpa)

      return (
        matchesSearch &&
        matchesStipend &&
        matchesDuration &&
        matchesEligibility
      )
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'stipend-high':
          return (b.stipend || 0) - (a.stipend || 0)

        case 'stipend-low':
          return (a.stipend || 0) - (b.stipend || 0)

        case 'duration':
          return (a.duration_months || 0) - (b.duration_months || 0)

        default:
          return b.internship_id - a.internship_id
      }
    })

  const recommendedInternships = [...internships]
    .map((internship) => ({
      ...internship,
      recommendationScore: getRecommendationScore(internship),
    }))
    .filter((internship) => internship.recommendationScore >= 40)
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, 3)

  console.log("Student Skills:", studentProfile?.skills)
  console.log("Internships:", internships)
  console.log("Recommended:", recommendedInternships)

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
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
          <h1 className="text-3xl font-bold mb-2">Student Dashboard</h1>
          <p className="text-blue-100">Find and apply to internships that match your skills</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
  {studentProfile && studentProfile.cgpa == null && (
  <div className="mb-6 p-4 bg-red-50 text-red-800 border border-red-200 rounded-lg">
    Please complete your profile before applying
  </div>
)}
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
            onClick={() => setTab('available')}
            className={`px-6 py-3 font-semibold border-b-2 transition ${
              tab === 'available'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            📋 Available Internships ({internships.length})
          </button>
          <button
            onClick={() => setTab('my-applications')}
            className={`px-6 py-3 font-semibold border-b-2 transition ${
              tab === 'my-applications'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            📝 My Applications ({applications.length})
          </button>
        </div>

        {/* Available Internships Tab */}
        {tab === 'available' && (
          <div>
            {recommendedInternships.length > 0 && (
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 text-yellow-600">
                  ⭐ Recommended for You
                </h2>

                <div className="grid gap-4">
                  {recommendedInternships.map((internship: any) => (
                    <div
                      key={internship.internship_id}
                      className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-5"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">
                            {internship.title}
                          </h3>

                          <p className="text-orange-700 font-semibold">
                            {internship.company?.name}
                          </p>

                          <p className="text-gray-600 mt-2">
                            {internship.description}
                          </p>

                          <p className="text-sm text-green-700 font-semibold mt-3">
                            {getCareerFit(internship)}
                          </p>

                          {internship.skills_required && (
                            <div className="mt-3">
                              <p className="text-sm font-semibold text-gray-700">
                                Required Skills:
                              </p>

                              <div className="flex flex-wrap gap-2 mt-2">
                                {internship.skills_required
                                  .split(',')
                                  .map((skill: string) => (
                                    <span
                                      key={skill}
                                      className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs"
                                    >
                                      {skill.trim()}
                                    </span>
                                  ))}
                              </div>
                            </div>
                          )}

                          {getSkillGap(internship).length > 0 && (
                            <div className="mt-3">
                              <p className="text-sm font-semibold text-red-700">
                                Missing Skills:
                              </p>

                              <div className="flex flex-wrap gap-2 mt-2">
                                {getSkillGap(internship).map((skill) => (
                                  <span
                                    key={skill}
                                    className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="bg-yellow-400 text-black px-4 py-2 rounded-full font-bold">
                          {internship.recommendationScore}% Match
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <h2 className="text-2xl font-bold mb-6">Available Internships</h2>
            <div className="mb-6">
              <input
                type="text"
                placeholder="Search internships, companies, skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full md:w-1/2 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <input
                type="number"
                placeholder="Minimum stipend"
                value={minStipend}
                onChange={(e) => setMinStipend(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg"
              />

              <input
                type="number"
                placeholder="Max duration (months)"
                value={maxDuration}
                onChange={(e) => setMaxDuration(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg"
              />

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg"
              >
                <option value="latest">Latest</option>
                <option value="stipend-high">Highest Stipend</option>
                <option value="stipend-low">Lowest Stipend</option>
                <option value="duration">Shortest Duration</option>
              </select>

              <label className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-4 py-3">
                <input
                  type="checkbox"
                  checked={eligibleOnly}
                  onChange={(e) => setEligibleOnly(e.target.checked)}
                />
                Eligible Only
              </label>
            </div>
            {filteredInternships.length === 0 ? (
              <div className="bg-white rounded-lg p-8 text-center text-gray-600">
                No internships available at the moment
              </div>
            ) : (
              <div className="grid gap-6">
                {filteredInternships.map(internship => {
                  return (
                    <div key={internship.internship_id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition p-6 border border-gray-200">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">{internship.title}</h3>
                          <p className="text-blue-600 font-semibold">{internship.company?.name}</p>
                        </div>
                        <button
                          onClick={() => handleApply(internship)}
                          disabled={hasApplied(internship.internship_id) || applyingId === internship.internship_id}
                          className={`px-6 py-2 rounded-lg font-semibold transition ${
                            hasApplied(internship.internship_id)
                              ? 'bg-gray-300 text-gray-700 cursor-not-allowed'
                              : applyingId === internship.internship_id
                                ? 'bg-blue-400 text-white'
                                : 'bg-blue-600 hover:bg-blue-700 text-white'
                          }`}
                        >
                          {applyingId === internship.internship_id
                            ? 'Applying...'
                            : hasApplied(internship.internship_id)
                              ? '✓ Applied'
                              : 'Apply Now'
                          }
                        </button>
                      </div>

                      {internship.description && (
                        <p className="text-gray-700 mb-4">{internship.description}</p>
                      )}

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
                        {internship.stipend && (
                          <div>
                            <p className="text-xs text-gray-600 font-semibold">STIPEND</p>
                            <p className="text-lg font-bold text-gray-900">₹{internship.stipend.toLocaleString()}</p>
                          </div>
                        )}
                        {internship.duration_months && (
                          <div>
                            <p className="text-xs text-gray-600 font-semibold">DURATION</p>
                            <p className="text-lg font-bold text-gray-900">{internship.duration_months} months</p>
                          </div>
                        )}
                        {internship.min_cgpa && (
                          <div>
                            <p className="text-xs text-gray-600 font-semibold">MIN CGPA</p>
                            <p className="text-lg font-bold text-gray-900">{internship.min_cgpa}</p>
                          </div>
                        )}
                        {internship.vacancies !== undefined && (
                          <div>
                            <p className="text-xs text-gray-600 font-semibold">VACANCIES</p>
                            <p className="text-lg font-bold text-purple-700">{internship.vacancies}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* My Applications Tab */}
        {tab === 'my-applications' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">My Applications</h2>
            {applications.length === 0 ? (
              <div className="bg-white rounded-lg p-8 text-center text-gray-600">
                <p className="mb-4">You haven't applied to any internships yet</p>
                <button
                  onClick={() => setTab('available')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold"
                >
                  Browse Internships
                </button>
              </div>
            ) : (
              <div className="grid gap-6">
                {applications.map(app => (
                  <div key={app.application_id} className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{app.internship?.title}</h3>
                        <p className="text-blue-600 font-semibold">{app.internship?.company?.name}</p>
                      </div>
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(app.status)}`}>
                        {app.status === 'Applied' && '⏳ Applied'}
                        {app.status === 'Selected' && '✓ Selected'}
                        {app.status === 'Rejected' && '✗ Rejected'}
                      </span>
                    </div>

                    {app.internship?.description && (
                      <p className="text-gray-700 mb-4">{app.internship.description}</p>
                    )}

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200 text-sm">
                      {app.internship?.stipend && (
                        <div>
                          <p className="text-xs text-gray-600 font-semibold">STIPEND</p>
                          <p className="font-bold text-gray-900">₹{app.internship.stipend.toLocaleString()}</p>
                        </div>
                      )}
                      {app.internship?.duration_months && (
                        <div>
                          <p className="text-xs text-gray-600 font-semibold">DURATION</p>
                          <p className="font-bold text-gray-900">{app.internship.duration_months} months</p>
                        </div>
                      )}
                      {app.applied_at && (
                        <div>
                          <p className="text-xs text-gray-600 font-semibold">APPLIED ON</p>
                          <p className="font-bold text-gray-900">{new Date(app.applied_at).toLocaleDateString()}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
