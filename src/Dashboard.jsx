import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Grid,
  IconButton,
  LinearProgress,
  Stack,
  Typography
} from '@mui/material';

import {
  AddCircleOutlineRounded,
  ArrowBackRounded,
  CloudDoneRounded,
  DeleteOutlineRounded,
  FolderOpenRounded,
  InsertDriveFileOutlined,
  SearchRounded,
  UploadFileRounded
} from '@mui/icons-material';

const icons = {
  Folder: FolderOpenRounded,
  PDF: InsertDriveFileOutlined,
  Sheet: InsertDriveFileOutlined,
  Image: InsertDriveFileOutlined,
  Archive: InsertDriveFileOutlined
};

export default function Dashboard({ onBack }) {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  // Load dashboard data
  const load = async () => {
    const response = await fetch('/api/dashboard');
    setData(await response.json());
  };

  useEffect(() => {
    load().catch(() =>
      setMessage(
        'Backend is not running. Run npm run dev from the project folder.'
      )
    );
  }, []);

  // Search files
  const search = async (value) => {
    setQuery(value);

    if (!data) return;

    const response = await fetch(
      `/api/files?q=${encodeURIComponent(value)}`
    );

    const files = await response.json();

    setData((current) => ({
      ...current,
      files
    }));
  };

  // Upload file
  const upload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setBusy(true);

    const form = new FormData();
    form.append('file', file);

    const response = await fetch('/api/files/upload', {
      method: 'POST',
      body: form
    });

    const result = await response.json();

    setBusy(false);

    setMessage(
      response.ok
        ? `${file.name} uploaded to ${result.uploadedTo}.`
        : result.error
    );

    if (response.ok) {
      load();
    }

    event.target.value = '';
  };

  // Remove file from CloudFusion list only
  const remove = async (id) => {
  await fetch(`/api/files/${id}`, {
    method: 'DELETE'
  });

  load();
};

const removeAccount = async (id, email) => {
  const confirmRemove = window.confirm(
    `Do you want to disconnect ${email} from CloudFusion? Your Google Drive files will NOT be deleted.`
  );

  if (!confirmRemove) return;

  try {
    const response = await fetch(`/api/accounts/${id}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      setMessage(`${email} disconnected successfully.`);
      load();
    } else {
      setMessage('Unable to disconnect the account.');
    }
  } catch (error) {
    setMessage('Unable to connect to the backend.');
  }
};

  // Open file in Google Drive
  const openFile = (file) => {
    if (file.webViewLink) {
      window.open(
        file.webViewLink,
        '_blank',
        'noopener,noreferrer'
      );
    } else {
      setMessage(
        'This file cannot be opened yet. Please reconnect the Google Drive account to sync file links.'
      );
    }
  };

  if (!data) {
    return (
      <Box className="app-view">
        <Container
          maxWidth="sm"
          sx={{
            textAlign: 'center',
            py: 16
          }}
        >
          <CircularProgress />

          <Typography mt={2}>
            {message || 'Loading your unified storage…'}
          </Typography>

          <Button
            sx={{ mt: 2 }}
            onClick={onBack}
          >
            Back to home
          </Button>
        </Container>
      </Box>
    );
  }

  const {
    summary,
    accounts,
    files
  } = data;

  return (
    <Box className="app-view">
      <Container
        maxWidth="lg"
        sx={{
          py: {
            xs: 3,
            md: 5
          }
        }}
      >

        {/* Header */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          mb={4}
        >
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
          >
            <Button
              startIcon={<ArrowBackRounded />}
              onClick={onBack}
            >
              Home
            </Button>

            <Typography
              variant="h5"
              fontWeight={850}
            >
              CloudFusion workspace
            </Typography>
          </Stack>

          <Button
            variant="outlined"
            startIcon={<AddCircleOutlineRounded />}
            component="a"
            href="/auth/google"
          >
            Connect Google Drive
          </Button>
        </Stack>

        {/* Message */}
        {message && (
          <Box className="notice">
            {message}
          </Box>
        )}

        <Grid
          container
          spacing={2.5}
        >

          {/* Main Content */}
          <Grid size={{ xs: 12, md: 8 }}>

            {/* Storage Card */}
            <Card
              className="workspace-card"
              elevation={0}
            >
              <CardContent>

                <Typography className="eyebrow">
                  Unified storage
                </Typography>

                <Stack
                  direction={{
                    xs: 'column',
                    sm: 'row'
                  }}
                  justifyContent="space-between"
                  alignItems={{
                    sm: 'center'
                  }}
                  spacing={1}
                >
                  <Box>

                    <Typography
                      variant="h3"
                      fontWeight={850}
                    >
                      {summary.total.toFixed(0)} GB
                    </Typography>

                    <Typography color="text.secondary">
                      {summary.used.toFixed(1)} GB used ·{' '}
                      {summary.free.toFixed(1)} GB free
                    </Typography>

                  </Box>

                  <Chip
                    icon={<CloudDoneRounded />}
                    label={`${accounts.length} accounts synced`}
                    className="live-chip"
                  />

                </Stack>

                <LinearProgress
                  variant="determinate"
                  value={summary.percent}
                  sx={{
                    mt: 3,
                    height: 12,
                    borderRadius: 6,
                    bgcolor: '#dfeffc',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 6
                    }
                  }}
                />

                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  mt={1}
                >
                  {summary.percent}% of unified storage used
                </Typography>

              </CardContent>
            </Card>

            {/* Files */}
            <Card
              className="workspace-card"
              elevation={0}
              sx={{ mt: 2.5 }}
            >
              <CardContent>

                <Stack
                  direction={{
                    xs: 'column',
                    sm: 'row'
                  }}
                  justifyContent="space-between"
                  spacing={2}
                  mb={2}
                >

                  <Box>

                    <Typography
                      variant="h6"
                      fontWeight={800}
                    >
                      All files
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      Search across every connected account.
                    </Typography>

                  </Box>

                  <Stack
                    direction="row"
                    spacing={1}
                  >

                    <Box className="search-box">

                      <SearchRounded />

                      <input
                        value={query}
                        onChange={(e) =>
                          search(e.target.value)
                        }
                        placeholder="Search files"
                      />

                    </Box>

                    <Button
                      component="label"
                      variant="contained"
                      startIcon={<UploadFileRounded />}
                      disabled={busy}
                    >
                      Upload

                      <input
                        hidden
                        type="file"
                        onChange={upload}
                      />

                    </Button>

                  </Stack>

                </Stack>

                {/* File List */}
                {files.map((file) => {

                  const Icon =
                    icons[file.type] ||
                    InsertDriveFileOutlined;

                  const account =
                    accounts.find(
                      (item) =>
                        item.id === file.accountId
                    );

                  return (
                    <Stack
                      className="workspace-file"
                      direction="row"
                      alignItems="center"
                      spacing={1.3}
                      key={file.id}
                    >

                      <Box className="file-icon">
                        <Icon fontSize="small" />
                      </Box>

                      <Box flex={1}>

                        {/* CLICKABLE FILE NAME */}
                        <Typography
                          fontWeight={750}
                          fontSize={14}
                          onClick={() => openFile(file)}
                          sx={{
                            cursor: file.webViewLink
                              ? 'pointer'
                              : 'default',

                            textDecoration:
                              file.webViewLink
                                ? 'underline'
                                : 'none',

                            '&:hover': {
                              opacity:
                                file.webViewLink
                                  ? 0.7
                                  : 1
                            }
                          }}
                        >
                          {file.name}
                        </Typography>

                        <Typography
                          fontSize={12}
                          color="text.secondary"
                        >
                          {file.folder} · {file.size} ·{' '}
                          {account?.name}
                        </Typography>

                      </Box>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        className="file-date"
                      >
                        {file.updated}
                      </Typography>

                      {/* Delete Button */}
                      <IconButton
                        aria-label={`Delete ${file.name}`}
                        size="small"
                        onClick={() =>
                          remove(file.id)
                        }
                      >
                        <DeleteOutlineRounded
                          fontSize="small"
                        />
                      </IconButton>

                    </Stack>
                  );
                })}

                {!files.length && (
                  <Typography
                    color="text.secondary"
                    py={3}
                    textAlign="center"
                  >
                    No files found.
                  </Typography>
                )}

              </CardContent>
            </Card>

          </Grid>

          {/* Connected Accounts */}
          <Grid size={{ xs: 12, md: 4 }}>

            <Typography
              fontWeight={850}
              mb={1.2}
            >
              Connected accounts
            </Typography>

          {accounts.map((account) => (

  <Card
    className="account-card"
    elevation={0}
    key={account.id}
  >

    <CardContent>

      <Stack
        direction="row"
        spacing={1.2}
        alignItems="center"
      >

        <Box
          className="account-dot"
          sx={{
            bgcolor: account.color
          }}
        >
          <Typography>
            {account.name[0]}
          </Typography>
        </Box>

        <Box flex={1}>

          <Typography
            fontWeight={800}
            fontSize={14}
          >
            {account.name}
          </Typography>

          <Typography
            color="text.secondary"
            fontSize={12}
          >
            {account.email}
          </Typography>

        </Box>

        {/* Disconnect Account Button */}
        <IconButton
          aria-label={`Disconnect ${account.email}`}
          size="small"
          onClick={() =>
            removeAccount(account.id, account.email)
          }
        >
          <DeleteOutlineRounded fontSize="small" />
        </IconButton>

      </Stack>

      <LinearProgress
        variant="determinate"
        value={
          account.total
            ? (account.used / account.total) * 100
            : 0
        }
        sx={{
          mt: 2,
          height: 6,
          borderRadius: 3,
          bgcolor: '#edf4fa',

          '& .MuiLinearProgress-bar': {
            bgcolor: account.color,
            borderRadius: 3
          }
        }}
      />

      <Typography
        color="text.secondary"
        fontSize={12}
        mt={0.7}
      >
        {account.used.toFixed(1)} GB of{' '}
        {account.total.toFixed(0)} GB used
      </Typography>

    </CardContent>

  </Card>
))}

</Grid>

</Grid>

</Container>

</Box>
);
}