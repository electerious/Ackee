export default (...args) => {
  return Array.prototype.slice.call(args, 1).reduce((a, b) => {
    return (...args) => Promise.resolve(a(...args)).then((result) => result ?? b(...args))
  }, args[0])
}
