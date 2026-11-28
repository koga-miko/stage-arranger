const router = require("express").Router();
const { body, validationResult } = require("express-validator");
require("dotenv").config();

const User = require("../models/user");
const validation = require("../handlers/validation");
const userController = require("../controllers/user");
const tokenHandler = require("../handlers/tokenHandler");
const rateLimit = require("express-rate-limit");

// ログイン/登録の総当たり対策（IPごと15分で20回まで）
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    errors: {
      param: "password",
      message: "試行回数が多すぎます。しばらく待ってから再試行してください",
    },
  },
});

// 新規登録は環境変数 ALLOW_REGISTER=true のときだけ受け付ける
const registrationGate = (req, res, next) => {
  if (process.env.ALLOW_REGISTER === "true") return next();
  return res.status(403).json({
    errors: [{ param: "username", msg: "現在、新規登録は受け付けていません" }],
  });
};
//ユーザー新規登録API
router.post(
  "/register",
  authLimiter,
  registrationGate,
  body("username")
    .isLength({ min: 2 })
    .withMessage("ユーザー名は2文字以上である必要があります"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("パスワードは8文字以上である必要があります"),
  body("confirmPassword")
    .isLength({ min: 8 })
    .withMessage("確認用パスワードは8文字以上である必要があります"),
  body("username").custom((value) => {
    return User.findOne({ username: value }).then((user) => {
      if (user) {
        return Promise.reject("このユーザーはすでに使われています");
      }
    });
  }),
  validation.validate,
  userController.register
);

// ログイン用API
router.post(
  "/login",
  authLimiter,
  body("username").isLength({ min: 1 }).withMessage("ユーザー名が空です"),
  body("password").isLength({ min: 1 }).withMessage("パスワードが空です"),
  validation.validate,
  userController.login
);

//JWT認証API
router.post("/verify-token", tokenHandler.verifyToken, (req, res) => {
  return res.status(200).json({
    user: req.user,
  });
});
module.exports = router;
