
import React from 'react'
import { IoArrowBackOutline } from 'react-icons/io5'
import { useNavigate } from 'react-router-dom'

const BackButton = () => {

    const navigate = useNavigate();

  return (
    <button onClick={() => navigate(-1)} className='bg-[#262626] hover:bg-[#333333] border border-gray-700 p-2.5 text-lg rounded-full text-gray-200 transition'> 
        <IoArrowBackOutline />
    </button>
  )
}

export default BackButton
