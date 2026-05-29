const auth = (req, res, next) => {
  const user = req.headers.userid;
  if (!user) return res.status(401).send("Unauthorized");
  next();
};

module.exports = auth;
