import React from 'react';
import { Button, CircularProgress, Box } from '@mui/material';

const CustomButton = ({
  children,
  isLoading = false,
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  fullWidth = false,
  startIcon,
  endIcon,
  disabled = false,
  sx = {},
  ...props
}) => {
  return (
    <Button
      variant={variant}
      color={color}
      size={size}
      fullWidth={fullWidth}
      disabled={disabled || isLoading}
      startIcon={isLoading ? null : startIcon}
      endIcon={isLoading ? null : endIcon}
      sx={{
        textTransform: 'none',
        fontWeight: 500,
        borderRadius: 2,
        ...(isLoading && {
          '& .MuiButton-startIcon, & .MuiButton-endIcon': {
            display: 'none',
          },
        }),
        ...sx,
      }}
      {...props}
    >
      {isLoading ? (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <CircularProgress size={24} color="inherit" sx={{ mr: 1 }} />
          Loading...
        </Box>
      ) : (
        children
      )}
    </Button>
  );
};

export default CustomButton;
