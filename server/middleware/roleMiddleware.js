const checkRole = (roles) => {
  return (req, res, next) => {
    const roleList = Array.isArray(roles) ? roles : [roles];
    if (!roleList.includes(req.headers.role)) {
      return res.status(403).send("Forbidden");
    }
    next();
  };
};

module.exports = checkRole;
