import React from 'react'


type TextInputProps = {
    label: string
    name: string
    type?: string
    required?: boolean
    disabled?: boolean
}

const TextInput = ({ label, name, type = "text", required = true, disabled = false }: TextInputProps) => {
    return (
        <div>
            <input type={type} required={required} disabled={disabled} id={name} name={name} placeholder={label} aria-label={label} className='w-full px-2 pb-9 border-b outline-none placeholder:text-black border-gray-300 rounded-md disabled:opacity-60' />
        </div>
    )
}

export default TextInput
