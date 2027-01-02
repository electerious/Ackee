import PropTypes from 'prop-types'

import renderCopyableField from './copyable-field.js'

const Textarea = (props) =>
  renderCopyableField('textarea', {
    className: 'input',
    id: props.id,
    required: props.required,
    disabled: props.disabled,
    readOnly: props.readOnly,
    placeholder: props.placeholder,
    value: props.value,
    rows: props.rows,
    onChange: props.onChange,
    copyOnFocus: props.copyOnFocus,
  })

Textarea.propTypes = {
  id: PropTypes.string,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
  readOnly: PropTypes.bool,
  placeholder: PropTypes.string,
  value: PropTypes.string,
  rows: PropTypes.number,
  onChange: PropTypes.func,
  copyOnFocus: PropTypes.bool,
}

export default Textarea
