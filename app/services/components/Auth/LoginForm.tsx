


//2nd forget password 
"use client"
import React, { FC, useState,useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  AiOutlineEye,
  AiOutlineEyeInvisible,
  AiFillGithub,
} from "react-icons/ai";
import { FcGoogle } from "react-icons/fc";
import { styles } from "../../../../app/styles/Style";
import toast from "react-hot-toast";
import { useLoginMutation } from "../../../../redux/features/auth/authApi";
import { store } from "@/redux/store";
import { signIn } from "next-auth/react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { useCheckProfileQuery } from "../../../../redux/features/services/dprofile/profileApi";

type Props = {
  setRoute: (route: string) => void;
  setOpen: (open: boolean) => void;
};

const schema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email!")
    .required("Please enter your email!"),
  password: Yup.string().required("Please enter your password!").min(6),
});

const Login: FC<Props> = ({ setRoute, setOpen }) => {
  const router = useRouter();
  const user = useSelector((state: store) => state.auth.user);
  const [show, setShow] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [login,{isLoading,isSuccess}] = useLoginMutation();

  const { data, refetch } = useCheckProfileQuery(
    { userId: user?._id, role: user?.role },
    { skip: !user?._id || !user?.role }
  );

  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema: schema,
    onSubmit: async ({ email, password }) => {
      try {
        const res = await login({ email, password }).unwrap();
        localStorage.setItem("token", res.accessToken);
        toast.success("Login Successful");
        router.push("/");
        // const profileRes = await refetch();

        // if (profileRes?.data?.profileCompleted === false) {
        //   router.push("/services/complete_profile");
        // } else {
          
        // }

        setOpen(false);
      } catch (err: any) {
        toast.error(err?.data?.message || "Login failed!");
      }
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = "Login successful";
      toast.success(message);
      router.push("/");
      
    }
  }, [isSuccess, setRoute]);

  const { errors, touched, values, handleChange, handleSubmit } = formik;

  // Forgot password form logic
  const [forgotEmail, setForgotEmail] = useState("");
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URI}/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: forgotEmail }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      toast.success("Reset link sent to your email.");
      setShowForgot(false); // go back to login
    } catch (err: any) {
      toast.error(err.message || "Reset failed");
    }
  };

  return (
    <div className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg mx-auto px-4 sm:px-6 md:px-8 lg:px-10">
      <h1 className={`${styles.title}`}>Login With UronHealth</h1>

      {!showForgot ? (
        <form onSubmit={handleSubmit} className="w-full">
          {/* Email */}
          <label className={`${styles.label}`} htmlFor="email">
            Enter your Email
          </label>
          <input
            type="email"
            name="email"
            value={values.email}
            onChange={handleChange}
            id="email"
            placeholder="Loginmail@gmail.com"
            className={`${errors.email && touched.email && "border-red-500"} ${
              styles.input
            }`}
          />
          {errors.email && touched.email && (
            <span className="text-red-500 pt-2 block">{errors.email}</span>
          )}

          {/* Password */}
          <div className="w-full mt-5 relative mb-1">
            <label className={`${styles.label}`} htmlFor="password">
              Enter your Password
            </label>
            <input
              type={!show ? "password" : "text"}
              name="password"
              value={values.password}
              onChange={handleChange}
              id="password"
              placeholder="Password!@%"
              className={`${
                errors.password && touched.password && "border-red-500"
              } ${styles.input}`}
            />
            {!show ? (
              <AiOutlineEyeInvisible
                className="absolute bottom-3 right-2 z-10 cursor-pointer"
                size={20}
                onClick={() => setShow(true)}
              />
            ) : (
              <AiOutlineEye
                className="absolute bottom-3 right-2 z-10 cursor-pointer"
                size={20}
                onClick={() => setShow(false)}
              />
            )}
            {errors.password && touched.password && (
              <span className="text-red-500 pt-2 block">{errors.password}</span>
            )}
          </div>

          {/* Forgot Password Button */}
          <div className="text-right mt-2">
            <button
              type="button"
              onClick={() => setShowForgot(true)}
              className="text-sm text-blue-600 hover:underline"
            >
              Forgot password?
            </button>
          </div>

          {/* Submit */}
          <div className="w-full mt-5">
            <input type="submit" value={isLoading?"Login.....":"Login"} className={`${styles.button}`}
            disabled={isLoading}
            />
          </div>



          {/* Switch to Signup */}
          <h5 className="text-center pt-4 font-Poppins text-[14px]">
            Not have any account?{" "}
            <span
              className="text-[#2190ff] pl-1 cursor-pointer"
              onClick={() => setRoute("Sign-up")}
            >
              Sign up
            </span>
          </h5>
        </form>
      ) : (
        <form onSubmit={handleForgotPassword} className="w-full mt-4">
          <label className={`${styles.label}`}>
            Enter your email to reset password
          </label>
          <input
            type="email"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            placeholder="you@example.com"
            className={`${styles.input}`}
          />
          <button
            type="submit"
            className="w-full mt-4 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            Send Reset Link
          </button>

          {/* Back to Login */}
          <div className="text-center mt-3">
            <button
              type="button"
              onClick={() => setShowForgot(false)}
              className="text-sm text-gray-600 hover:underline"
            >
              Back to Login
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default Login;




