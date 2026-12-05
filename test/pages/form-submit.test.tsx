import React from 'react'

import FormSubmitExample, { addFormSubmitValidations, FormSubmitLibrary } from '@components/form-submit'
import FormSubmit from '@pages/form-submit'
import '@testing-library/jest-dom'
import { render } from '@testing-library/react'

jest.mock('@components/form-submit')
jest.mock('next/script', () => ({
  __esModule: true,
  default: ({ onReady, src }: { onReady: () => void; src: string }) => {
    const { useEffect } = require('react')
    useEffect(onReady, [])
    return <span data-script-src={src} />
  },
}))

describe('form-submit example', () => {
  beforeAll(() => {
    jest.mocked(FormSubmitExample).mockReturnValue(<></>)
  })

  it('should render FormSubmitExample', () => {
    render(<FormSubmit />)
    expect(FormSubmitExample).toHaveBeenCalledTimes(1)
  })

  it('loads the form-submit library', () => {
    render(<FormSubmit />)
    expect(document.querySelector('[data-script-src="/form-submit.js"]')).toBeInTheDocument()
  })

  it('adds the form-submit validations once the library is ready', () => {
    const formSubmit = { addValidation: jest.fn() } as unknown as FormSubmitLibrary
    window.formSubmit = formSubmit

    render(<FormSubmit />)
    expect(addFormSubmitValidations).toHaveBeenCalledWith(formSubmit)
  })

  it('renders with correct title', () => {
    render(<FormSubmit />)
    expect(document.title).toEqual('form-submit example page | github.com/davidbowland/form-submit')
  })

  it('excludes the page from search indexes', () => {
    render(<FormSubmit />)
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
  })
})
