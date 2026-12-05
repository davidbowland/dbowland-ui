import React from 'react'

import FormSubmitExample, { addFormSubmitValidations, FormSubmitLibrary } from './index'
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'

type Validator = (value: string, el: HTMLInputElement) => string

const formSubmit = {
  addValidation: jest.fn(),
  getErrorMessage: jest.fn(),
  validation: {
    formatDate: jest.fn(),
    isDate: jest.fn(),
  },
}

const getInput = (id: string): HTMLInputElement => document.getElementById(id) as HTMLInputElement

const setup = (): Validator[] => {
  render(<FormSubmitExample />)
  addFormSubmitValidations(formSubmit as unknown as FormSubmitLibrary)
  return formSubmit.addValidation.mock.calls.map(([, validator]) => validator)
}

const checkBoxes = (count: number): void => {
  Array.from(document.querySelectorAll<HTMLInputElement>('input[data-form-submit-group="checkbox-options"]'))
    .slice(0, count)
    .forEach((checkbox) => {
      checkbox.checked = true
    })
}

describe('form-submit example component', () => {
  beforeAll(() => {
    formSubmit.addValidation.mockReturnValue(formSubmit)
    formSubmit.getErrorMessage.mockReturnValue(undefined)
    formSubmit.validation.isDate.mockReturnValue(true)
  })

  it('should render nine forms', () => {
    render(<FormSubmitExample />)

    expect(screen.getByText(/Form 1 - Numbers/i)).toBeInTheDocument()
    expect(screen.getByText(/Form 2 - Contact/i)).toBeInTheDocument()
    expect(screen.getByText(/Form 3 - Time\/date/i)).toBeInTheDocument()
    expect(screen.getByText(/Form 4 - Text areas/i)).toBeInTheDocument()
    expect(screen.getByText(/Form 5 - Radio buttons and check boxes/i)).toBeInTheDocument()
    expect(screen.getByText(/Form 6 - Web addresses/i)).toBeInTheDocument()
    expect(screen.getByText(/Form 7 - Sensitive data/i)).toBeInTheDocument()
    expect(screen.getByText(/Form 8 - Fanciness/i)).toBeInTheDocument()
    expect(screen.getByText(/Form 9 - All optional/i)).toBeInTheDocument()
  })

  describe('addFormSubmitValidations', () => {
    it('registers five validations in order', () => {
      setup()

      expect(formSubmit.addValidation.mock.calls.map(([target]) => target)).toEqual([
        getInput('lessthan50'),
        getInput('doubled'),
        getInput('date-weird'),
        'input[data-form-submit-group="alpha-input"]',
        'input[data-form-submit-group="checkbox-options"]',
      ])
    })

    describe('less than 50', () => {
      it.each([
        ['abc', 'Invalid number'],
        ['50', '50 is not less than 50'],
        ['60', 'Number must be less than 50'],
        ['49', ''],
        ['-3', ''],
      ])('returns the expected message for %p', (value, expected) => {
        const [lessThan50] = setup()

        expect(lessThan50(value, getInput('lessthan50'))).toEqual(expected)
      })
    })

    describe('doubled', () => {
      it('returns invalid number for a non-number', () => {
        const [, doubled] = setup()
        getInput('lessthan50').value = '20'

        expect(doubled('abc', getInput('doubled'))).toEqual('Invalid number')
      })

      it('returns an error when the less-than-50 field has an error', () => {
        const [, doubled] = setup()
        getInput('lessthan50').value = '60'
        formSubmit.getErrorMessage.mockReturnValueOnce('Number must be less than 50')

        expect(doubled('120', getInput('doubled'))).toEqual('Less than 50 field is invalid')
        expect(formSubmit.getErrorMessage).toHaveBeenCalledWith(getInput('lessthan50'))
      })

      it('returns an error when the less-than-50 field is not a number', () => {
        const [, doubled] = setup()
        getInput('lessthan50').value = 'abc'

        expect(doubled('40', getInput('doubled'))).toEqual('Less than 50 field is invalid')
      })

      it('returns a mismatch message when the value is not double', () => {
        const [, doubled] = setup()
        getInput('lessthan50').value = '20'

        expect(doubled('41', getInput('doubled'))).toEqual('Value 41 does not match expected value 40')
      })

      it('returns an empty string when the value is double', () => {
        const [, doubled] = setup()
        getInput('lessthan50').value = '20'

        expect(doubled('40', getInput('doubled'))).toEqual('')
      })
    })

    describe('weird date', () => {
      it('leaves a correctly formatted date alone', () => {
        const [, , weirdDate] = setup()
        const el = getInput('date-weird')
        el.value = '5, 12 2026'

        expect(weirdDate('5, 12 2026', el)).toEqual('')
        expect(el.value).toEqual('5, 12 2026')
        expect(formSubmit.validation.isDate).toHaveBeenCalledWith('5, 12 2026', 'd, m yyyy')
        expect(formSubmit.validation.formatDate).not.toHaveBeenCalled()
      })

      it('rewrites a reformattable date', () => {
        const [, , weirdDate] = setup()
        const el = getInput('date-weird')
        el.value = '12/05/2026'
        formSubmit.validation.isDate.mockReturnValueOnce(false).mockReturnValueOnce(true)
        formSubmit.validation.formatDate.mockReturnValueOnce('5, 12 2026')

        expect(weirdDate('12/05/2026', el)).toEqual('')
        expect(el.value).toEqual('5, 12 2026')
        expect(formSubmit.validation.formatDate).toHaveBeenCalledWith('12/05/2026', 'd, m yyyy')
        expect(formSubmit.validation.isDate).toHaveBeenNthCalledWith(2, '5, 12 2026', 'd, m yyyy')
      })

      it('returns an error for a date that cannot be reformatted', () => {
        const [, , weirdDate] = setup()
        const el = getInput('date-weird')
        el.value = 'garbage'
        formSubmit.validation.isDate.mockReturnValueOnce(false).mockReturnValueOnce(false)
        formSubmit.validation.formatDate.mockReturnValueOnce('garbage')

        expect(weirdDate('garbage', el)).toEqual('Please enter a date in the bizarre format "D, M YYYY"')
        expect(el.value).toEqual('garbage')
      })
    })

    describe('alphabetical', () => {
      it.each([
        ['', 'pizza', 'Please enter a word in both boxes.'],
        ['pizza', '', 'Please enter a word in both boxes.'],
        ['pizza', 'apple', '"pizza" does not come before "apple" alphabetically.'],
        ['Apple', 'apple', '"Apple" does not come before "apple" alphabetically.'],
        ['apple', 'Pizza', ''],
      ])('returns the expected message for %p and %p', (left, right, expected) => {
        const [, , , alphabetical] = setup()
        getInput('alpha-left').value = left
        getInput('alpha-right').value = right

        expect(alphabetical(left, getInput('alpha-left'))).toEqual(expected)
      })
    })

    describe('checkbox options', () => {
      it.each([
        [0, 'Please check 3 more options'],
        [2, 'Please check 1 more option'],
        [3, ''],
        [4, 'Please uncheck 1 more option'],
        [5, 'Please uncheck 2 more options'],
      ])('returns the expected message when %p boxes are checked', (count, expected) => {
        const [, , , , checkboxOptions] = setup()
        checkBoxes(count)

        expect(checkboxOptions('', getInput('checkbox-option-1'))).toEqual(expected)
      })
    })
  })
})
