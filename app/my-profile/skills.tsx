"use client"

import { alertError, hideLoading, showLoading, toast } from "@components/ui"
import { Skill } from "@service/my-profile/user"
import { useRouter } from "next/navigation"
import { KeyboardEvent, useState } from "react"

interface Props {
  skills: Skill[]
  headerText: string
  saveText: string
  addText: string
  removeText: string
  placeholderText: string
  hirableSkillDescription: string
  duplicatedError: string
  successMessage: string
  errorMessage: string
  errorHeader: string
  networkError: string
}
const maxSkillLength = 100
export default function Skills({
  skills,
  headerText,
  saveText,
  addText,
  removeText,
  placeholderText,
  hirableSkillDescription,
  duplicatedError,
  successMessage,
  errorMessage,
  errorHeader,
  networkError,
}: Props) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [values, setValues] = useState<Skill[]>(skills)
  const [text, setText] = useState("")
  const [hirable, setHirable] = useState(false)

  function toggle() {
    if (!editing) {
      setValues(skills)
    }
    setText("")
    setHirable(false)
    setEditing(!editing)
  }

  function add() {
    const value = text.trim()
    if (value.length === 0) {
      return
    }
    const lower = value.toLowerCase()
    if (values.some((item) => item.skill.toLowerCase() === lower)) {
      alertError(duplicatedError, errorHeader)
      return
    }
    setValues((prev) => [...prev, { skill: value, hirable }])
    setText("")
    setHirable(false)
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
    showLoading()
    fetch("/api/my-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skills: values }),
    })
      .then(async (res) => {
        if (res.ok) {
          toast(successMessage)
          setEditing(false)
          router.refresh()
        } else if (res.status === 422) {
          const data = await res.json().catch(() => null)
          if (Array.isArray(data) && data.length > 0 && data[0].message) {
            alertError(data[0].message, errorHeader)
          } else {
            alertError(errorMessage, errorHeader)
          }
        } else {
          alertError(errorMessage, errorHeader)
        }
      })
      .catch(() => alertError(networkError, errorHeader))
      .finally(() => hideLoading())
  }

  return (
    <div id="userSkills" className="card">
      <header>
        <i className="material-icons highlight">local_mall</i>
        {headerText}
        <button type="button" id="skillBtn" name="skillBtn" className="btn-edit" onClick={toggle} aria-expanded={editing}></button>
      </header>
      {editing ? (
        <>
          <section className="chip-list">
            {values.map((item, index) => (
              <div key={item.skill} className="chip">
                {item.skill}
                {item.hirable === true && <i className="star" />}
                <button type="button" className="close" aria-label={removeText} onClick={() => remove(index)}></button>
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
                  placeholder={placeholderText}
                  onChange={(e) => {
                    setText(e.target.value)
                  }}
                  onKeyDown={onKeyDown}
                  autoComplete="off"
                />
                <input
                  type="checkbox"
                  id="hirable"
                  name="hirable"
                  checked={hirable}
                  aria-label={hirableSkillDescription}
                  onChange={(e) => setHirable(e.target.checked)}
                />
                <span>{hirableSkillDescription}</span>
                <button type="button" id="addSkillBtn" name="addSkillBtn" className="btn-add" aria-label={addText} onClick={add}></button>
              </div>
            </label>
          </div>
          <footer>
            <button type="button" id="cancelSkillBtn" name="cancelSkillBtn" className="btn-cancel" onClick={toggle}>
              Cancel
            </button>
            <button type="button" id="saveSkillBtn" name="saveSkillBtn" onClick={save}>
              {saveText}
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
        {hirableSkillDescription}
      </p>
    </div>
  )
}
