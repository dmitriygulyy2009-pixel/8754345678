package com.sandstrike.game;
import android.app.Activity;
import android.os.*;
import android.view.*;
import android.webkit.*;
public class MainActivity extends Activity{
 WebView w;
 protected void onCreate(Bundle b){super.onCreate(b);
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  if(Build.VERSION.SDK_INT>=28)getWindow().getAttributes().layoutInDisplayCutoutMode=1;
  w=new WebView(this);WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(true);s.setMediaPlaybackRequiresUserGesture(false);
  setContentView(w);w.loadUrl("file:///android_asset/index.html");}
 public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)getWindow().getDecorView().setSystemUiVisibility(5894);}
 protected void onPause(){super.onPause();w.onPause();w.pauseTimers();}
 protected void onResume(){super.onResume();w.onResume();w.resumeTimers();}
}
