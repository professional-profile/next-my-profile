"use client"

import { alertError, hideLoading, showLoading, toast } from "@components/ui"
import { useRouter } from "next/navigation"
import { KeyboardEvent, useState } from "react"

interface Props {
  interests: string[]
  headerText: string
  saveText: string
  addText: string
  removeText: string
  placeholderText: string
  duplicatedError: string
  successMessage: string
  errorMessage: string
  errorHeader: string
  networkError: string
}
const maxInterestLength = 100
export default function Interests({
  interests,
  headerText,
  saveText,
  addText,
  removeText,
  placeholderText,
  duplicatedError,
  successMessage,
  errorMessage,
  errorHeader,
  networkError,
}: Props) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [values, setValues] = useState<string[]>(interests)
  const [text, setText] = useState("")

  function toggle() {
    if (!editing) {
      setValues(interests)
    }
    setText("")
    setEditing(!editing)
  }

  function add() {
    const value = text.trim()
    if (value.length === 0) {
      return
    }
    const lower = value.toLowerCase()
    if (values.some((item) => item.toLowerCase() === lower)) {
      alertError(duplicatedError, errorHeader)
      return
    }
    setValues((prev) => [...prev, value])
    setText("")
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
      body: JSON.stringify({ interests: values }),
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
    <div id="userInterests" className="card border-bottom-highlight">
      <header>
        <i className="material-icons highlight">flash_on</i>
        {headerText}
        <button type="button" id="interestBtn" name="interestBtn" className="btn-edit" onClick={toggle} aria-expanded={editing}></button>
      </header>
      {editing ? (
        <>
          <section className="chip-list">
            {values.map((item, index) => (
              <div key={item} className="chip">
                {item}
                <button type="button" className="close" aria-label={`${removeText}`} onClick={() => remove(index)}></button>
              </div>
            ))}
            <div className="chip-input-container">
              <input
                type="text"
                id="interest"
                name="interest"
                value={text}
                maxLength={maxInterestLength}
                placeholder={placeholderText}
                onChange={(e) => {
                  setText(e.target.value)
                }}
                onKeyDown={onKeyDown}
                autoComplete="off"
              />
              <button type="button" id="addInterestBtn" name="addInterestBtn" className="btn-add" aria-label={addText} onClick={add}></button>
            </div>
          </section>
          <footer>
            <button type="button" id="cancelInterestBtn" name="cancelInterestBtn" className="btn-cancel" onClick={toggle}>
              Cancel
            </button>
            <button type="button" id="saveInterestBtn" name="saveInterestBtn" onClick={save}>
              {saveText}
            </button>
          </footer>
        </>
      ) : (
        <section className="chip-list">
          {interests.map((item, index) => (
            <div key={index} className="chip" tabIndex={index}>
              {item}
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
