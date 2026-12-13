// no need to use this in Express 5 because it has built-in error handling for async functions.
export default (func) => {
  return (req, res, next) => {
    func(req, res, next).catch(next);
  };
};