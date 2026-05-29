const checkRole = (role) => {
  return (req, res, next) => {
    if (req.headers.role !== role) {
      return res.status(403).send("Forbidden");
    }
    next();
  };
};

module.exports = checkRole;
