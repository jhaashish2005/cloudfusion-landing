import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  CssBaseline,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';

import { alpha, createTheme, ThemeProvider } from '@mui/material/styles';

import {
  AccountTreeRounded,
  AnalyticsRounded,
  ArrowForwardRounded,
  AutoAwesomeRounded,
  CloudDoneRounded,
  CloudQueueRounded,
  FolderOpenRounded,
  InsertDriveFileOutlined,
  MenuRounded,
  SearchRounded,
  SecurityRounded,
  StorageRounded,
  UploadFileRounded,
} from '@mui/icons-material';

import './styles.css';
import Dashboard from './Dashboard';


/* =========================
   THEME
========================= */

const theme = createTheme({
  palette: {
    primary: {
      main: '#0877e6',
      dark: '#075bb0',
    },

    background: {
      default: '#f7fbff',
    },

    text: {
      primary: '#102a43',
      secondary: '#5d728a',
    },
  },

  typography: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',

    h1: {
      fontWeight: 800,
      letterSpacing: '-0.055em',
    },

    h2: {
      fontWeight: 750,
      letterSpacing: '-0.04em',
    },
  },

  shape: {
    borderRadius: 18,
  },

  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          textTransform: 'none',
          fontWeight: 700,
          padding: '11px 20px',
        },
      },
    },
  },
});


/* =========================
   FEATURES DATA
========================= */

const features = [
  [
    'Connect Multiple Google Accounts',
    'Link every Drive account in seconds, without losing context.',
    AccountTreeRounded,
  ],

  [
    'Unified File Explorer',
    'Browse folders and files from every account in one clean view.',
    FolderOpenRounded,
  ],

  [
    'Smart Upload',
    'Let CloudFusion choose the account with the best available space.',
    UploadFileRounded,
  ],

  [
    'Global Search',
    'Find any file instantly, no matter where it lives.',
    SearchRounded,
  ],

  [
    'Storage Analytics',
    'See usage, trends, and capacity across all your storage.',
    AnalyticsRounded,
  ],

  [
    'Secure Authentication',
    'Google OAuth keeps access secure and always under your control.',
    SecurityRounded,
  ],
];


/* =========================
   STEPS DATA
========================= */

const steps = [
  [
    '01',
    'Connect Google Accounts',
    'Securely add the Google Drive accounts you already use.',
    AccountTreeRounded,
  ],

  [
    '02',
    'View All Files in One Place',
    'A single explorer makes every folder feel local.',
    FolderOpenRounded,
  ],

  [
    '03',
    'Search Instantly',
    'One search reaches across all connected accounts.',
    SearchRounded,
  ],

  [
    '04',
    'Upload Automatically',
    'Smart routing places new files where they fit best.',
    UploadFileRounded,
  ],
];


/* =========================
   BRAND COMPONENT
========================= */

function Brand() {
  return (
    <Stack
      direction="row"
      spacing={1.1}
      alignItems="center"
    >
      <Box className="brand-mark">
        <CloudQueueRounded fontSize="small" />
      </Box>

      <Typography
        fontWeight={800}
        fontSize={20}
        letterSpacing="-0.04em"
      >
        CloudFusion
      </Typography>
    </Stack>
  );
}


/* =========================
   SECTION TITLE
========================= */

function SectionTitle({
  eyebrow,
  title,
  copy,
  center = true,
}) {
  return (
    <Box
      textAlign={center ? 'center' : 'left'}
      maxWidth={660}
      mx={center ? 'auto' : 0}
      mb={5}
    >
      <Typography className="eyebrow">
        {eyebrow}
      </Typography>

      <Typography
        variant="h2"
        fontSize={{
          xs: 32,
          md: 44,
        }}
        lineHeight={1.08}
        mb={1.5}
      >
        {title}
      </Typography>

      {copy && (
        <Typography
          color="text.secondary"
          fontSize={{
            xs: 16,
            md: 17,
          }}
        >
          {copy}
        </Typography>
      )}
    </Box>
  );
}


/* =========================
   STAT COMPONENT
========================= */

function Stat({
  label,
  value,
  color,
}) {
  return (
    <Box>
      <Stack
        direction="row"
        spacing={0.6}
        alignItems="center"
      >
        <Box
          width={8}
          height={8}
          borderRadius="50%"
          bgcolor={color}
        />

        <Typography
          fontSize={12}
          color="text.secondary"
        >
          {label}
        </Typography>
      </Stack>

      <Typography
        fontWeight={800}
        fontSize={15}
      >
        {value}
      </Typography>
    </Box>
  );
}


/* =========================
   DASHBOARD PREVIEW
========================= */

function DashboardPreview() {
  const recentFiles = [
    [
      'Project proposal.pdf',
      'Docs · 2.4 MB',
      '#ff6b6b',
    ],

    [
      'Product assets',
      'Photos · 84 files',
      '#a679ff',
    ],

    [
      'Q3 planning.xlsx',
      'Sheets · 840 KB',
      '#21b790',
    ],
  ];

  return (
    <Box className="dashboard-wrap">

      <Card
        className="dashboard-card"
        elevation={0}
      >
        <CardContent
          sx={{
            p: {
              xs: 2.5,
              sm: 3.5,
            },

            '&:last-child': {
              pb: {
                xs: 2.5,
                sm: 3.5,
              },
            },
          }}
        >

          {/* Storage Header */}

          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Stack
              direction="row"
              spacing={1.25}
              alignItems="center"
            >
              <Box className="mini-logo">
                <StorageRounded fontSize="small" />
              </Box>

              <Box>
                <Typography fontWeight={800}>
                  Storage overview
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  All accounts synced
                </Typography>
              </Box>
            </Stack>

            <Chip
              label="Live"
              size="small"
              className="live-chip"
            />
          </Stack>


          {/* Storage Panel */}

          <Box className="storage-panel">

            <Stack
              direction={{
                xs: 'column',
                sm: 'row',
              }}
              justifyContent="space-between"
              spacing={2}
            >
              <Box>
                <Typography
                  color="text.secondary"
                  fontSize={13}
                >
                  Total storage
                </Typography>

                <Typography
                  variant="h3"
                  fontWeight={800}
                  fontSize={36}
                >
                  60{' '}

                  <Typography
                    component="span"
                    fontSize={17}
                    color="text.secondary"
                    fontWeight={600}
                  >
                    GB
                  </Typography>
                </Typography>
              </Box>


              <Stack
                direction="row"
                spacing={1.5}
              >
                <Stat
                  label="Used"
                  value="32 GB"
                  color="#0877e6"
                />

                <Stat
                  label="Free"
                  value="28 GB"
                  color="#8ec8ff"
                />
              </Stack>
            </Stack>


            <LinearProgress
              variant="determinate"
              value={53.3}
              sx={{
                mt: 2.5,
                height: 10,
                borderRadius: 5,
                bgcolor: '#dfeffc',

                '& .MuiLinearProgress-bar': {
                  borderRadius: 5,
                },
              }}
            />


            <Stack
              direction="row"
              justifyContent="space-between"
              mt={1}
            >
              <Typography
                variant="caption"
                color="text.secondary"
              >
                32 GB used
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                53% of total
              </Typography>
            </Stack>

          </Box>


          {/* Recent Files */}

          <Typography
            fontWeight={750}
            fontSize={14}
            mt={3}
            mb={1.25}
          >
            Recent files
          </Typography>


          {recentFiles.map(
            ([name, meta, color]) => (
              <Stack
                className="file-row"
                direction="row"
                alignItems="center"
                spacing={1.25}
                key={name}
              >
                <Box
                  className="file-icon"
                  sx={{
                    color,
                    bgcolor: alpha(color, 0.12),
                  }}
                >
                  <InsertDriveFileOutlined
                    fontSize="small"
                  />
                </Box>


                <Box flex={1}>
                  <Typography
                    fontWeight={700}
                    fontSize={13}
                  >
                    {name}
                  </Typography>

                  <Typography
                    fontSize={11}
                    color="text.secondary"
                  >
                    {meta}
                  </Typography>
                </Box>


                <CloudDoneRounded
                  sx={{
                    color: '#28b881',
                    fontSize: 18,
                  }}
                />
              </Stack>
            )
          )}

        </CardContent>
      </Card>


      {/* Smart Routing Badge */}

      <Box className="float-badge smart-badge">

        <AutoAwesomeRounded />

        <Box>
          <Typography
            fontSize={11}
            color="text.secondary"
          >
            Smart routing
          </Typography>

          <Typography
            fontSize={12}
            fontWeight={800}
          >
            Best Drive selected
          </Typography>
        </Box>

      </Box>


      {/* Account Badge */}

      <Box className="float-badge account-badge">

        <Box className="avatar-stack">
          <span>G</span>
          <span>G</span>
          <span>G</span>
        </Box>

        <Typography
          fontSize={12}
          fontWeight={800}
        >
          3 accounts connected
        </Typography>

      </Box>

    </Box>
  );
}


/* =========================
   MAIN APP COMPONENT
========================= */

function App() {

  const [dashboard, setDashboard] = useState(
    window.location.hash.startsWith('#dashboard')
  );

  const [menuAnchor, setMenuAnchor] = useState(null);


  useEffect(() => {

    const onHash = () => {
      setDashboard(
        window.location.hash.startsWith('#dashboard')
      );
    };


    window.addEventListener(
      'hashchange',
      onHash
    );


    return () => {
      window.removeEventListener(
        'hashchange',
        onHash
      );
    };

  }, []);


  const openDashboard = () => {
    window.location.hash = 'dashboard';
    setDashboard(true);
  };


  const closeDashboard = () => {
    window.location.hash = '';
    setDashboard(false);
  };


  /* =========================
     DASHBOARD PAGE
  ========================= */

  if (dashboard) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />

        <Dashboard
          onBack={closeDashboard}
        />
      </ThemeProvider>
    );
  }


  /* =========================
     LANDING PAGE
  ========================= */

  return (
    <ThemeProvider theme={theme}>

      <CssBaseline />

      <Box sx={{ overflow: 'hidden' }}>


        {/* =========================
           NAVBAR
        ========================= */}

        <AppBar
          position="sticky"
          elevation={0}
          color="transparent"
          className="nav"
        >
          <Container maxWidth="lg">

            <Toolbar
              disableGutters
              sx={{
                minHeight: {
                  xs: 70,
                  md: 78,
                },

                justifyContent: 'space-between',
              }}
            >

              <Brand />


              {/* Navigation Links */}

              <Stack
                direction="row"
                spacing={3.5}
                className="nav-links"
              >
                <Typography
                  component="a"
                  href="#features"
                >
                  Features
                </Typography>

                <Typography
                  component="a"
                  href="#how-it-works"
                >
                  How it works
                </Typography>

                <Typography
                  component="a"
                  href="#benefits"
                >
                  Benefits
                </Typography>
              </Stack>


              {/* Navigation Buttons */}

              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
              >

                <Button
                  className="signin"
                  color="inherit"
                  onClick={openDashboard}
                >
                  Sign in
                </Button>


                <Button
                  variant="contained"
                  disableElevation
                  onClick={openDashboard}
                >
                  Get started
                </Button>


                <IconButton
                  className="mobile-menu"
                  aria-label="Open navigation"
                  aria-controls={
                    menuAnchor ? 'mobile-nav-menu' : undefined
                  }
                  aria-expanded={
                    menuAnchor ? 'true' : undefined
                  }
                  onClick={(event) =>
                    setMenuAnchor(event.currentTarget)
                  }
                >
                  <MenuRounded />
                </IconButton>

                <Menu
                  id="mobile-nav-menu"
                  anchorEl={menuAnchor}
                  open={Boolean(menuAnchor)}
                  onClose={() => setMenuAnchor(null)}
                  anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                  }}
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                >
                  {[
                    ['Features', 'features'],
                    ['How it works', 'how-it-works'],
                    ['Benefits', 'benefits'],
                  ].map(([label, target]) => (
                    <MenuItem
                      key={target}
                      onClick={() => {
                        setMenuAnchor(null);
                        window.location.hash = target;
                      }}
                    >
                      {label}
                    </MenuItem>
                  ))}

                  <MenuItem
                    onClick={() => {
                      setMenuAnchor(null);
                      openDashboard();
                    }}
                  >
                    Sign in
                  </MenuItem>
                </Menu>

              </Stack>

            </Toolbar>

          </Container>
        </AppBar>


        <Box component="main">
          {/* =========================
             HERO SECTION
          ========================= */}

          <Box className="hero">
            <Container maxWidth="lg">

              <Grid
                container
                alignItems="center"
                spacing={{
                  xs: 5,
                  md: 3,
                }}
              >

                {/* Left Side */}

                <Grid size={{ xs: 12, md: 6 }}>

                  <Box className="hero-copy">

                    <Chip
                      icon={<AutoAwesomeRounded />}
                      label="Your drives, finally in sync"
                      className="hero-chip"
                    />


                    <Typography
                      variant="h1"
                      fontSize={{
                        xs: 44,
                        sm: 56,
                        md: 66,
                      }}
                      lineHeight={0.99}
                      mt={2.5}
                      mb={2.25}
                    >
                      One space for
                      <br />

                      <Box
                        component="span"
                        className="gradient-text"
                      >
                        every Drive.
                      </Box>
                    </Typography>


                    <Typography
                      fontSize={{
                        xs: 17,
                        md: 19,
                      }}
                      lineHeight={1.6}
                      color="text.secondary"
                      maxWidth={520}
                    >
                      Manage Multiple Google Drive Accounts as One Virtual
                      Storage. CloudFusion gives your files a single,
                      intelligent home.
                    </Typography>


                    <Stack
                      direction={{
                        xs: 'column',
                        sm: 'row',
                      }}
                      spacing={1.5}
                      mt={3.5}
                    >

                      <Button
                        variant="contained"
                        size="large"
                        endIcon={<ArrowForwardRounded />}
                        onClick={openDashboard}
                      >
                        Get Started
                      </Button>


                      <Button
                        variant="outlined"
                        size="large"
                        color="primary"
                        href="#how-it-works"
                      >
                        Learn More
                      </Button>

                    </Stack>


                    {/* Trust Section */}

                    <Stack
                      direction="row"
                      spacing={1.25}
                      alignItems="center"
                      mt={3.2}
                    >

                      <Stack
                        direction="row"
                        className="trust-avatars"
                      >
                        <span>JD</span>
                        <span>AM</span>
                        <span>SL</span>
                      </Stack>


                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        <b style={{ color: '#102a43' }}>
                          2,000+
                        </b>{' '}
                        users simplifying their storage
                      </Typography>

                    </Stack>

                  </Box>

                </Grid>


                {/* Right Side Dashboard */}

                <Grid size={{ xs: 12, md: 6 }}>
                  <DashboardPreview />
                </Grid>

              </Grid>

            </Container>
          </Box>


          {/* =========================
             FEATURES SECTION
          ========================= */}

          <Box
            component="section"
            id="features"
            py={{
              xs: 9,
              md: 13,
            }}
          >

            <Container maxWidth="lg">

              <SectionTitle
                eyebrow="Everything in one place"
                title="Storage that works like one system."
                copy="Simple tools that take the friction out of managing a growing collection of Drive accounts."
              />


              <Grid
                container
                spacing={2.25}
              >

                {features.map(
                  ([title, text, Icon]) => (

                    <Grid
                      size={{
                        xs: 12,
                        sm: 6,
                        md: 4,
                      }}
                      key={title}
                    >

                      <Card
                        className="feature-card"
                        elevation={0}
                      >

                        <CardContent>

                          <Box className="feature-icon">
                            <Icon />
                          </Box>


                          <Typography
                            variant="h6"
                            fontWeight={800}
                            mb={0.75}
                          >
                            {title}
                          </Typography>


                          <Typography
                            variant="body2"
                            color="text.secondary"
                            lineHeight={1.65}
                          >
                            {text}
                          </Typography>

                        </CardContent>

                      </Card>

                    </Grid>

                  )
                )}

              </Grid>

            </Container>

          </Box>


          {/* =========================
             HOW IT WORKS
          ========================= */}

          <Box
            component="section"
            id="how-it-works"
            className="soft-section"
            py={{
              xs: 9,
              md: 13,
            }}
          >

            <Container maxWidth="lg">

              <SectionTitle
                eyebrow="Built for clarity"
                title="Four steps to a calmer workflow."
              />


              <Grid
                container
                spacing={2}
              >

                {steps.map(
                  ([num, title, text, Icon]) => (

                    <Grid
                      size={{
                        xs: 12,
                        sm: 6,
                        md: 3,
                      }}
                      key={title}
                    >

                      <Box className="step">

                        <Typography className="step-number">
                          {num}
                        </Typography>


                        <Box className="step-icon">
                          <Icon />
                        </Box>


                        <Typography
                          fontWeight={800}
                          fontSize={17}
                          mb={0.8}
                        >
                          {title}
                        </Typography>


                        <Typography
                          variant="body2"
                          color="text.secondary"
                          lineHeight={1.65}
                        >
                          {text}
                        </Typography>

                      </Box>

                    </Grid>

                  )
                )}

              </Grid>

            </Container>

          </Box>


          {/* =========================
             BENEFITS SECTION
          ========================= */}

          <Box
            component="section"
            id="benefits"
            py={{
              xs: 9,
              md: 13,
            }}
          >

            <Container maxWidth="lg">

              <Grid
                container
                spacing={5}
                alignItems="center"
              >

                {/* Left Side */}

                <Grid size={{ xs: 12, md: 5 }}>

                  <SectionTitle
                    center={false}
                    eyebrow="Made for momentum"
                    title="Less juggling. More getting things done."
                    copy="CloudFusion turns fragmented cloud storage into a simple, dependable workspace."
                  />


                  <Button
                    variant="contained"
                    endIcon={<ArrowForwardRounded />}
                    onClick={openDashboard}
                  >
                    Start for free
                  </Button>

                </Grid>


                {/* Right Side */}

                <Grid size={{ xs: 12, md: 7 }}>

                  <Grid
                    container
                    spacing={2}
                  >

                    {[
                      [
                        'No Account Switching',
                        'Jump between files, not browser tabs.',
                        CloudQueueRounded,
                      ],

                      [
                        'Smart Storage Management',
                        'Capacity decisions made automatically.',
                        StorageRounded,
                      ],

                      [
                        'Fast Search',
                        'Every account, one lightning-fast search.',
                        SearchRounded,
                      ],

                      [
                        'Secure Access',
                        'Your data stays protected with OAuth.',
                        SecurityRounded,
                      ],
                    ].map(
                      ([title, text, Icon]) => (

                        <Grid
                          size={{
                            xs: 12,
                            sm: 6,
                          }}
                          key={title}
                        >

                          <Box className="benefit">

                            <Icon />


                            <Box>

                              <Typography fontWeight={800}>
                                {title}
                              </Typography>


                              <Typography
                                variant="body2"
                                color="text.secondary"
                                mt={0.4}
                              >
                                {text}
                              </Typography>

                            </Box>

                          </Box>

                        </Grid>

                      )
                    )}

                  </Grid>

                </Grid>

              </Grid>

            </Container>

          </Box>


          {/* =========================
             CTA SECTION
          ========================= */}

          <Box
            component="section"
            className="cta-section"
          >

            <Container maxWidth="md">

              <Box className="cta-box">

                <CloudDoneRounded
                  sx={{
                    fontSize: 42,
                    mb: 1.5,
                  }}
                />


                <Typography
                  variant="h2"
                  fontSize={{
                    xs: 30,
                    md: 42,
                  }}
                  color="white"
                >
                  Your storage is ready to work together.
                </Typography>


                <Typography
                  color="rgba(255,255,255,.78)"
                  mt={1.25}
                  mb={3}
                >
                  Connect your Google accounts and see the whole picture.
                </Typography>


                <Button
                  variant="contained"
                  color="inherit"
                  onClick={openDashboard}
                  sx={{
                    color: 'primary.main',
                    bgcolor: 'white',

                    '&:hover': {
                      bgcolor: '#eaf5ff',
                    },
                  }}
                >
                  Open workspace
                </Button>

              </Box>

            </Container>

          </Box>

        </Box>


        {/* =========================
           FOOTER
        ========================= */}

        <Box
          component="footer"
          className="footer"
        >

          <Container maxWidth="lg">

            <Stack
              direction={{
                xs: 'column',
                sm: 'row',
              }}
              justifyContent="space-between"
              spacing={3}
              alignItems={{
                xs: 'flex-start',
                sm: 'center',
              }}
            >

              {/* Footer Brand */}

              <Box>

                <Brand />

                <Typography
                  variant="body2"
                  color="text.secondary"
                  mt={1}
                >
                  Unified Multi-Google Drive Storage
                </Typography>

              </Box>


              {/* Footer Links */}

              <Stack
                direction="row"
                spacing={3}
              >

                <Typography
                  component="a"
                  href="https://github.com/jhaashish2005"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-link"
                >
                  GitHub
                </Typography>


                <Typography
                  component="a"
                  href="mailto:ashishbju2005@gmail.com"
                  className="footer-link"
                >
                  Contact
                </Typography>

              </Stack>

            </Stack>


            <Divider sx={{ my: 3 }} />


            <Typography
              variant="body2"
              color="text.secondary"
            >
              © {new Date().getFullYear()} CloudFusion. All rights reserved.
            </Typography>

          </Container>

        </Box>

      </Box>

    </ThemeProvider>
  );
}


/* =========================
   RENDER APP
========================= */

createRoot(
  document.getElementById('root')
).render(
  <App />
);