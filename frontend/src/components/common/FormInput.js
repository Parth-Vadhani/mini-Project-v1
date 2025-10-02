import React from 'react';
import {
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  OutlinedInput,
  InputAdornment,
  IconButton,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  Switch,
  Slider,
  Box,
  Typography,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';

const FormInput = ({
  type = 'text',
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  helperText,
  options = [],
  required = false,
  disabled = false,
  fullWidth = true,
  multiline = false,
  rows = 1,
  placeholder = '',
  startAdornment,
  endAdornment,
  select = false,
  ...props
}) => {
  const [showPassword, setShowPassword] = React.useState(false);

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const renderInput = () => {
    if (select) {
      return (
        <Select
          labelId={`${name}-label`}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          error={!!error}
          disabled={disabled}
          fullWidth={fullWidth}
          input={<OutlinedInput />}
          {...cleanProps}
        >
          {options.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      );
    }

    if (type === 'password') {
      return (
        <OutlinedInput
          id={name}
          name={name}
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          error={!!error}
          disabled={disabled}
          fullWidth={fullWidth}
          placeholder={placeholder}
          startAdornment={
            startAdornment && (
              <InputAdornment position="start">
                {startAdornment}
              </InputAdornment>
            )
          }
          endAdornment={
            <InputAdornment position="end">
              <IconButton
                aria-label="toggle password visibility"
                onClick={handleClickShowPassword}
                onMouseDown={handleMouseDownPassword}
                edge="end"
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          }
          {...cleanProps}
        />
      );
    }

    return (
      <TextField
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        error={!!error}
        helperText={error || helperText}
        disabled={disabled}
        fullWidth={fullWidth}
        multiline={multiline}
        rows={rows}
        placeholder={placeholder}
        variant="outlined"
        InputProps={{
          startAdornment: startAdornment && (
            <InputAdornment position="start">
              {startAdornment}
            </InputAdornment>
          ),
          endAdornment: endAdornment && (
            <InputAdornment position="end">
              {endAdornment}
            </InputAdornment>
          ),
        }}
        {...cleanProps}
      />
    );
  };

  // Filter out props that shouldn't be passed to DOM elements
  const {
    InputProps,
    inputProps,
    InputLabelProps,
    SelectProps,
    FormHelperTextProps,
    ...cleanProps
  } = props;

  return (
    <FormControl
      variant="outlined"
      fullWidth={fullWidth}
      error={!!error}
      disabled={disabled}
      sx={{ 
        mb: 3,
        '& .MuiInputLabel-root': {
          position: 'relative',
          transform: 'none',
          marginBottom: '8px',
          color: 'text.primary',
          fontSize: '0.875rem',
          fontWeight: 600,
          '&.Mui-focused': {
            color: 'text.primary',
          },
        },
        '& .MuiOutlinedInput-root': {
          marginTop: '4px',
          '& fieldset': {
            borderRadius: '8px',
          },
        },
      }}
    >
      {label && (
        <InputLabel 
          htmlFor={name} 
          sx={{
            transform: 'none',
            position: 'static',
            marginBottom: '4px',
            '&.MuiInputLabel-shrink': {
              transform: 'none',
            },
          }}
        >
          {label} {required && <span style={{ color: 'error.main', marginLeft: '4px' }}>*</span>}
        </InputLabel>
      )}
      {renderInput()}
      {error && !select && (
        <FormHelperText error sx={{ mt: 1, ml: 0 }}>{error}</FormHelperText>
      )}
    </FormControl>
  );
};

export default FormInput;
