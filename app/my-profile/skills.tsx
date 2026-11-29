"use client"

import { alertError, hideLoading, showConfirm, showLoading, toast } from "@components/ui"
import { Skill } from "@service/my-profile/user"
import { useRouter } from "next/navigation"
import { StringMap } from "onecore"
import { KeyboardEvent, useState } from "react"

interface Props {
  skills: Skill[]
  resource: StringMap
}
const maxSkillLength = 100
export default function Skills({ skills, resource }: Props) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [values, setValues] = useState<Skill[]>(skills)
  const [text, setText] = useState("")
  const [hirable, setHirable] = useState(false)
  const [error, setError] = useState("")

  function toggle() {
    if (!editing) {
      setValues(skills)
    }
    setText("")
    setHirable(false)
    setError("")
    setEditing(!editing)
  }

  function add() {
    const value = text.trim()
    if (value.length === 0) {
      return
    }
    const lower = value.toLowerCase()
    if (values.some((item) => item.skill.toLowerCase() === lower)) {
      setError(resource.error_duplicated_skill)
      return
    }
    setValues((prev) => [...prev, { skill: value, hirable }])
    setText("")
    setHirable(false)
    setError("")
  }

  function remove(index: number) {
    setValues((prev) => prev.filter((_, i) => i !== index))
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault()
      add()
    }
  }

  function save() {
    showConfirm(resource.msg_confirm_save, resource.header_confirm, () => {
      showLoading()
      fetch("/api/my-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills: values }),
      })
        .then(async (res) => {
          if (res.ok) {
            toast(resource.success_save_my_profile)
            setEditing(false)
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
    <div id="userSkills" className="card">
      <header>
        <i className="material-icons highlight">local_mall</i>
        {resource.skills}
        <button type="button" id="skillBtn" name="skillBtn" className="btn-edit" onClick={toggle} aria-expanded={editing}></button>
      </header>
      {editing ? (
        <>
          <section className="chip-list">
            {values.map((item, index) => (
              <div key={item.skill} className="chip">
                {item.skill}
                {item.hirable === true && <i className="star" />}
                <button type="button" className="close" aria-label={`${resource.remove} ${item.skill}`} onClick={() => remove(index)}></button>
              </div>
            ))}
          </section>
          <div className="form">
            <label>
              <div className="chip-input-container">
                <input
                  type="text"
                  id="skill"
                  name="skill"
                  value={text}
                  maxLength={maxSkillLength}
                  placeholder={resource.placeholder_user_profile_skill}
                  onChange={(e) => {
                    setText(e.target.value)
                    setError("")
                  }}
                  onKeyDown={onKeyDown}
                  autoComplete="off"
                />
                <input
                  type="checkbox"
                  id="hirable"
                  name="hirable"
                  checked={hirable}
                  aria-label={resource.user_profile_hirable_skill}
                  onChange={(e) => setHirable(e.target.checked)}
                />
                <span>{resource.user_profile_hirable_skill}</span>
                <button type="button" id="addSkillBtn" name="addSkillBtn" className="btn-add" aria-label={resource.button_add_skill} onClick={add}></button>
              </div>
              {error && <span className="span-error">{error}</span>}
            </label>
          </div>
          <footer>
            <button type="button" id="cancelSkillBtn" name="cancelSkillBtn" className="btn-cancel" onClick={toggle}>
              {resource.cancel}
            </button>
            <button type="button" id="saveSkillBtn" name="saveSkillBtn" onClick={save}>
              {resource.save}
            </button>
          </footer>
        </>
      ) : (
        <section className="chip-list">
          {skills.map((item, index) => (
            <div key={index} className="chip">
              {item.skill}
              {item.hirable === true && <i className="star" />}
            </div>
          ))}
        </section>
      )}
      <hr />
      <p className="description">
        <i className="star" />
        {resource.user_profile_hirable_skill}
      </p>
    </div>
  )
}
