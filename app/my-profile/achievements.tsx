"use client"

import { formatText } from "@components/format"
import { alertError, hideLoading, showConfirm, showLoading, toast } from "@components/ui"
import { Achievement } from "@service/my-profile/user"
import { useRouter } from "next/navigation"
import { StringMap } from "onecore"
import { useState } from "react"

interface Props {
  achievements: Achievement[]
  resource: StringMap
}
const maxSubjectLength = 100
const maxDescriptionLength = 500
const emptyAchievement: Achievement = { subject: "", description: "", highlight: false }

export default function Achievements({ achievements, resource }: Props) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  // -1 means a new achievement is being created
  const [editIndex, setEditIndex] = useState(-1)
  const [value, setValue] = useState<Achievement>(emptyAchievement)
  const [error, setError] = useState("")

  function toggle() {
    setEditIndex(-1)
    setValue(emptyAchievement)
    setError("")
    setEditing(!editing)
  }

  function select(index: number) {
    const item = achievements[index]
    setEditIndex(index)
    setValue({ subject: item.subject || "", description: item.description || "", highlight: item.highlight === true })
    setError("")
  }

  function createNew() {
    setEditIndex(-1)
    setValue(emptyAchievement)
    setError("")
  }

  function change<K extends keyof Achievement>(name: K, v: Achievement[K]) {
    setValue((prev) => ({ ...prev, [name]: v }))
    setError("")
  }

  function save() {
    const subject = value.subject.trim()
    if (subject.length === 0) {
      setError(formatText(resource.error_required, resource.placeholder_user_profile_achievement_subject))
      return
    }
    const lower = subject.toLowerCase()
    if (achievements.some((item, i) => i !== editIndex && (item.subject || "").trim().toLowerCase() === lower)) {
      setError(resource.error_duplicated_achievement)
      return
    }
    const achievement: Achievement = { subject, description: value.description.trim(), highlight: value.highlight === true }
    const list = editIndex >= 0 ? achievements.map((item, i) => (i === editIndex ? achievement : item)) : [...achievements, achievement]

    showConfirm(resource.msg_confirm_save, resource.header_confirm, () => {
      showLoading()
      fetch("/api/my-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ achievements: list }),
      })
        .then(async (res) => {
          if (res.ok) {
            toast(resource.success_save_my_profile)
            setEditing(false)
            setEditIndex(-1)
            setValue(emptyAchievement)
            router.refresh()
          } else if (res.status === 422) {
            const data = await res.json().catch(() => null)
            if (Array.isArray(data) && data.length > 0 && data[0].message) {
              setError(data[0].message)
            } else {
              alertError(resource.error_response_body, resource.header_error)
            }
          } else if (res.status === 403) {
            alertError(resource.error_403, resource.header_error)
          } else if (res.status === 410) {
            alertError(resource.error_410, resource.header_error)
          } else if (res.status === 409) {
            alertError(resource.error_409, resource.header_error)
          } else {
            alertError(resource.fail_save_my_profile, resource.header_error)
          }
        })
        .catch(() => alertError(resource.error_network, resource.header_error))
        .finally(() => hideLoading())
    })
  }

  return (
    <div id="userAchievements" className="card border-bottom-highlight">
      <header>
        <i className="material-icons highlight">beenhere</i>
        {resource.achievements}
        <button type="button" id="achievementBtn" name="achievementBtn" className="btn-edit" onClick={toggle} aria-expanded={editing}></button>
      </header>
      {achievements.map((achievement, index) => (
        <section key={index} className="item">
          <h4>
            {achievement.subject}
            {achievement.highlight && <i className="star float-right" />}
            {editing && (
              <button
                type="button"
                className="btn-edit"
                aria-label={`${resource.button_edit_achievement} ${achievement.subject}`}
                aria-pressed={editIndex === index}
                onClick={() => select(index)}
              ></button>
            )}
          </h4>
          <p className="description">{achievement.description}</p>
          <hr />
        </section>
      ))}
      {editing && (
        <>
          <div className="form">
            {editIndex >= 0 && (
              <button type="button" id="newAchievementBtn" name="newAchievementBtn" className="btn-add" onClick={createNew}>
                {resource.button_add_achievement}
              </button>
            )}
            <label>
              {resource.placeholder_user_profile_achievement_subject}
              <input
                type="text"
                id="achievementSubject"
                name="achievementSubject"
                value={value.subject}
                maxLength={maxSubjectLength}
                placeholder={resource.placeholder_user_profile_achievement_subject}
                onChange={(e) => change("subject", e.target.value)}
                autoComplete="off"
                required
              />
            </label>
            <label>
              {resource.placeholder_user_profile_achievement_description}
              <textarea
                id="achievementDescription"
                name="achievementDescription"
                value={value.description}
                maxLength={maxDescriptionLength}
                placeholder={resource.placeholder_user_profile_achievement_description}
                onChange={(e) => change("description", e.target.value)}
              />
            </label>
            <label className="checkbox-container">
              <input
                type="checkbox"
                id="achievementHighlight"
                name="achievementHighlight"
                checked={value.highlight === true}
                onChange={(e) => change("highlight", e.target.checked)}
              />
              {resource.user_profile_highlight_achievement}
            </label>
            {error && <span className="span-error">{error}</span>}
          </div>
          <footer>
            <button type="button" id="cancelAchievementBtn" name="cancelAchievementBtn" className="btn-cancel" onClick={toggle}>
              {resource.cancel}
            </button>
            <button type="button" id="saveAchievementBtn" name="saveAchievementBtn" onClick={save}>
              {resource.save}
            </button>
          </footer>
        </>
      )}
    </div>
  )
}
