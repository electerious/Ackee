import humanNumber from 'human-number'

export default (number) => {
  const roundedNumber = Math.round(number)
  const formattedNumber = humanNumber(roundedNumber)
  const cleanNumber = formattedNumber.replace('.0', '')

  return cleanNumber
}
