import PropTypes from 'prop-types'
import { useEffect, useRef } from 'react'

import renderCopyableField from './copyable-field.js'

const Input = (props) => {
  const ref = useRef(null)

  useEffect(() => {
    if (props.focused === true) ref.current.focus()
  }, [])

  const type = {
    text: 'text',
    username: 'text',
    password: 'password',
  }[props.type]

  const autoComplete = {
    text: undefined,
    username: 'username',
    password: 'current-password',
  }[props.type]

  return renderCopyableField('input', {
    ref,
    className: 'input',
    autoCapitalize: 'off',
    autoCorrect: 'off',
    autoComplete,
    type,
    id: props.id,
    required: props.required,
    disabled: props.disabled,
    readOnly: props.readOnly,
    placeholder: props.placeholder,
    value: props.value,
    onChange: props.onChange,
    copyOnFocus: props.copyOnFocus,
  })
}

Input.propTypes = {
  type: PropTypes.oneOf(['text', 'username', 'password']).isRequired,
  id: PropTypes.string,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
  readOnly: PropTypes.bool,
  focused: PropTypes.bool,
  placeholder: PropTypes.string.isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func,
  copyOnFocus: PropTypes.bool,
}

export default Input
