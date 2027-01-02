import PropTypes from 'prop-types'
import { Fragment, createElement as h, useId } from 'react'

import Input from './input.js'
import Label from './label.js'

const IdField = ({ label, value }) => {
  const id = useId()

  return h(
    Fragment,
    null,
    h(Label, { htmlFor: id }, label),
    h(Input, {
      type: 'text',
      id,
      readOnly: true,
      placeholder: label,
      value,
      copyOnFocus: true,
    }),
  )
}

IdField.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
}

export default IdField
