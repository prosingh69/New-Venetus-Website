import React from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import AppLayout from './Components/Layout/AppLayout'
import Home from './Pages/Home'
import About from './Pages/About'
import Service from './Pages/Service'
import Portfolio from './Pages/Portfolio'
import Process from './Pages/Process'
import Contact from './Pages/Contact'
import ClientTestimonial from './Pages/ClientTestimonial'
import LocationHome from './Pages/LocationHome'
import Videos from './Pages/Videos'

const App = () => {
  const router = createBrowserRouter([
    {
      path:"/",
      element:<AppLayout/>,
      children:[
        {
          path:"/",
          element:<Home/>
        },
        {
          path:'/about',
          caseSensitive: true,
          element:<About/>
        },
        {
          path:'/About',
          caseSensitive: true,
          element:<Navigate to="/about" replace />
        },
        {
          path:'/services',
          caseSensitive: true,
          element:<Service/>
        },
        {
          path:'/Services',
          caseSensitive: true,
          element:<Navigate to="/services" replace />
        },
        {
          path:'/portfolio',
          caseSensitive: true,
          element:<Portfolio/>
        },
        {
          path:'/Portfolio',
          caseSensitive: true,
          element:<Navigate to="/portfolio" replace />
        },
        {
          path:'/videos',
          caseSensitive: true,
          element:<Videos/>
        },
        {
          path:'/Videos',
          caseSensitive: true,
          element:<Navigate to="/videos" replace />
        },
        {
          path:'/video',
          caseSensitive: true,
          element:<Navigate to="/videos" replace />
        },
        {
          path:'/Video',
          caseSensitive: true,
          element:<Navigate to="/videos" replace />
        },
        {
          path:"/process",
          caseSensitive: true,
          element:<Process/>
        },
        {
          path:"/Process",
          caseSensitive: true,
          element:<Navigate to="/process" replace />
        },
        {
          path:"/contact",
          caseSensitive: true,
          element:<Contact/>
        },
        {
          path:"/Contact",
          caseSensitive: true,
          element:<Navigate to="/contact" replace />
        },
        {
          path:"/testimonial",
          caseSensitive: true,
          element:<ClientTestimonial/>
        },
        {
          path:"/Testimonial",
          caseSensitive: true,
          element:<Navigate to="/testimonial" replace />
        },
        {
          path:"/Testinomial",
          caseSensitive: true,
          element:<Navigate to="/testimonial" replace />
        },
        // Location Landing Page Routes (Matches KariGhars architecture)
        {
          path: "/interior-designers-in-sarjapur-road",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-in-dommasandra",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-in-varthur",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-in-sompura",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-in-muthanallur",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-in-indiranagar",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-sarjapura",
          element: <Navigate to="/interior-designers-in-sarjapur" replace />
        },
        {
          path: "/interior-designers-in-sarjapura",
          element: <Navigate to="/interior-designers-in-sarjapur" replace />
        },
        {
          path: "/interior-designers-in-sarjapur",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-in-hsr-layout",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-in-koramangala",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-in-whitefield",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-in-electronic-city",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-in-jp-nagar",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-in-bellandur",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-in-yelahanka",
          element: <LocationHome />
        },
        // Dynamic slug fallback for any additional Bangalore locations
        {
          path: "/interior-designers-in-:slug",
          element: <LocationHome />
        },
        {
          path: "/interior-designers-:slug",
          element: <LocationHome />
        }
      ]
    }
  ])
  return (
    <RouterProvider router={router}/>
  )
}

export default App