import PropTypes from 'prop-types'
import { createElement as h, useId } from 'react'

import Input from '../input.js'
import Label from '../label.js'
import Select from '../select.js'
import Spacer from '../spacer.js'

import useDeleteToken from '../../api/hooks/tokens/use-delete-token.js'
import useUpdateToken from '../../api/hooks/tokens/use-update-token.js'
import { permissionOptions } from '../../constants/token-permissions.js'
import useInputs from '../../hooks/use-inputs.js'
import commonModalProps from '../../utils/common-modal-props.js'

const ModalTokenEdit = (props) => {
  const updateToken = useUpdateToken(props.id)
  const deleteToken = useDeleteToken(props.id)

  const [inputs, onInputChange] = useInputs({
    title: props.title,
  })

  const onSubmit = (event) => {
    event.preventDefault()
    updateToken(inputs)
    props.closeModal()
  }

  const onDelete = (event) => {
    event.preventDefault()

    const confirmed = confirm(
      `Are you sure you want to delete the token "${props.title}"? This action cannot be undone.`,
    )
    if (!confirmed) return

    deleteToken()
    props.closeModal()
  }

  const titleId = useId()
  const idId = useId()
  const permissionId = useId()
  const lastUsedId = useId()
  const lastUsed = props.lastUsed == null ? 'Never used' : new Date(props.lastUsed).toLocaleString()

  return h(
    'form',
    { className: 'card', onSubmit },
    h(
      'div',
      { className: 'card__inner' },

      h(Spacer, { size: 0.5 }),

      h(Label, { htmlFor: titleId }, 'Token title'),

      h(Input, {
        type: 'text',
        id: titleId,
        required: true,
        focused: true,
        placeholder: 'Token title',
        value: inputs.title,
        onChange: onInputChange('title'),
      }),

      h(Label, { htmlFor: idId }, 'Token ID'),

      h(Input, {
        type: 'text',
        id: idId,
        readOnly: true,
        placeholder: 'Token ID',
        value: props.id,
      }),
      h(Label, { htmlFor: permissionId }, 'Permission'),
      h(Select, {
        id: permissionId,
        disabled: true,
        value: props.permission,
        items: permissionOptions,
      }),

      h(Label, { htmlFor: lastUsedId }, 'Last used'),
      h(Input, {
        type: 'text',
        id: lastUsedId,
        disabled: true,
        placeholder: 'Last used',
        value: lastUsed,
      }),
    ),
    h(
      'div',
      { className: 'card__footer' },

      h(
        'button',
        {
          type: 'button',
          className: 'card__button link',
          onClick: props.closeModal,
        },
        'Close',
      ),

      h('div', {
        className: 'card__separator',
      }),

      h(
        'button',
        {
          type: 'button',
          className: 'card__button link color-destructive',
          onClick: onDelete,
        },
        'Delete',
      ),

      h('div', {
        className: 'card__separator',
      }),

      h(
        'button',
        {
          className: 'card__button card__button--primary link color-white',
        },
        'Rename',
      ),
    ),
  )
}

ModalTokenEdit.propTypes = {
  ...commonModalProps,
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  permission: PropTypes.string.isRequired,
  lastUsed: PropTypes.string,
}

export default ModalTokenEdit
