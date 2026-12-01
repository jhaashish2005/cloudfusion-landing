import { useEffect, useRef, useState } from 'react';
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

const LOAD_ERROR =
  'Backend is not running. Run npm run dev from the project folder.';

export default function Dashboard({ onBack }) {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const searchRequest = useRef(0);

  // Load the dashboard, optionally applying the current search term.
  const load = async (searchTerm = '') => {
    const response = await fetch('/api/dashboard');

    if (!response.ok) {
      throw new Error('Unable to load your storage.');
    }

    const payload = await response.json();

    if (
      !payload ||
      !Array.isArray(payload.accounts) ||
      !Array.isArray(payload.files)
    ) {
      throw new Error('The server returned an unexpected response.');
    }

    if (searchTerm.trim()) {
      const fileResponse = await fetch(
        `/api/files?q=${encodeURIComponent(searchTerm)}`
      );

      if (fileResponse.ok) {
        payload.files = await fileResponse.json();
      }
    }

    setData(payload);
  };

  const refresh = async (searchTerm = query) => {
    try {
      await load(searchTerm);
    } catch (error) {
      setMessage(error.message || LOAD_ERROR);
    }
  };

  // Load dashboard data and read the OAuth redirect status.
  useEffect(() => {
    const params = new URLSearchParams(
      window.location.hash.split('?')[1] || ''
    );
    const googleStatus = params.get('google');

    if (googleStatus === 'connected') {
      setMessage('Google Drive connected successfully.');
    } else if (googleStatus === 'setup-required') {
      setMessage(
        'Google OAuth is not configured yet. Add your credentials to .env and restart the server.'
      );
    } else if (googleStatus === 'denied') {
      setMessage('Google Drive connection was cancelled.');
    }

    if (googleStatus) {
      window.history.replaceState(null, '', '#dashboard');
    }

    refresh('');
  }, []);

  // Search files across every connected account.
  const search = async (value) => {
    setQuery(value);

    if (!data) return;

    const requestId = ++searchRequest.current;

    try {
      const response = await fetch(
        `/api/files?q=${encodeURIComponent(value)}`
      );

      if (!response.ok) {
        throw new Error('Unable to search files.');
      }

      const files = await response.json();

      // Ignore responses that arrive after a newer keystroke.
      if (requestId !== searchRequest.current) return;

      setData((current) =>
        current ? { ...current, files } : current
      );
    } catch (error) {
      if (requestId === searchRequest.current) {
        setMessage(error.message || 'Unable to search files.');
      }
    }
  };

  // Upload a file to the account with the most free space.
  const upload = async (event) => {
    const file = event.target.files?.[0];

    // Clear the input immediately so the same file can be selected again.
    event.target.value = '';

    if (!file) return;

    setBusy(true);
    setMessage('');

    try {
      const form = new FormData();
      form.append('file', file);

      const response = await fetch('/api/files/upload', {
        method: 'POST',
        body: form
      });

      const result = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || 'Upload failed.');
      }

      setMessage(`${file.name} uploaded to ${result.uploadedTo}.`);
      await load(query);
    } catch (error) {
      setMessage(error.message || 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  // Remove a file from the CloudFusion list only.
  const remove = async (file) => {
    const confirmed = window.confirm(
      `Remove ${file.name} from CloudFusion? Your Google Drive file will NOT be deleted.`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/files/${encodeURIComponent(file.id)}`,
        { method: 'DELETE' }
      );

      const result = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || 'Unable to remove the file.');
      }

      setMessage(result.message || 'File removed.');
      await load(query);
    } catch (error) {
      setMessage(error.message || 'Unable to remove the file.');
    }
  };

  // Disconnect an account without touching the real Google Drive.
  const removeAccount = async (id, email) => {
    const confirmRemove = window.confirm(
      `Do you want to disconnect ${email} from CloudFusion? Your Google Drive files will NOT be deleted.`
    );

    if (!confirmRemove) return;

    try {
      const response = await fetch(
        `/api/accounts/${encodeURIComponent(id)}`,
        { method: 'DELETE' }
      );

      const result = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || 'Unable to disconnect the account.');
      }

      setMessage(`${email} disconnected successfully.`);
      await load(query);
    } catch (error) {
      setMessage(
        error.message || 'Unable to connect to the backend.'
      );
    }
  };

  // Open a synced file in Google Drive.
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
          {message ? (
            <>
              <Typography color="error" mb={2}>
                {message}
              </Typography>

              <Stack
                direction="row"
                spacing={1.5}
                justifyContent="center"
              >
                <Button
                  variant="contained"
                  onClick={() => {
                    setMessage('');
                    refresh('');
                  }}
                >
                  Retry
                </Button>

                <Button onClick={onBack}>
                  Back to home
                </Button>
              </Stack>
            </>
          ) : (
            <>
              <CircularProgress />

              <Typography mt={2}>
                Loading your unified storage…
              </Typography>
            </>
          )}
        </Container>
      </Box>
    );
  }

  const {
    summary = {
      total: 0,
      used: 0,
      free: 0,
      percent: 0
    },
    accounts = [],
    files = []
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
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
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
                        aria-label="Search files"
                      />

                    </Box>

                    <Button
                      component="label"
                      variant="contained"
                      startIcon={<UploadFileRounded />}
                      disabled={busy}
                    >
                      {busy ? 'Uploading…' : 'Upload'}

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
                          {file.folder} · {file.size}
                          {account ? ` · ${account.name}` : ''}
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
                        aria-label={`Remove ${file.name} from CloudFusion`}
                        size="small"
                        onClick={() => remove(file)}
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
                        {account.name?.[0] || '?'}
                      </Typography>
                    </Box>

                    <Box flex={1}>

                      <Typography
                        fontWeight={800}
                        fontSize={14}
                      >
                        {account.name || 'Google Drive'}
                      </Typography>

                      <Typography
                        color="text.secondary"
                        fontSize={12}
                      >
                        {account.email || 'No email on file'}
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
                        ? Math.min(
                            100,
                            (Number(account.used || 0) /
                              account.total) *
                              100
                          )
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
                    {Number(account.used || 0).toFixed(1)} GB of{' '}
                    {Number(account.total || 0).toFixed(0)} GB used
                  </Typography>

                </CardContent>

              </Card>
            ))}

            {!accounts.length && (
              <Card
                className="account-card"
                elevation={0}
              >
                <CardContent>
                  <Typography
                    fontWeight={800}
                    fontSize={14}
                  >
                    No accounts connected
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={12}
                    mt={0.5}
                  >
                    Choose “Connect Google Drive” to add your first
                    account.
                  </Typography>
                </CardContent>
              </Card>
            )}

          </Grid>

        </Grid>

      </Container>

    </Box>
  );
}
