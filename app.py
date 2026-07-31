import streamlit as st
import pandas as pd
import numpy as np
import io

st.set_page_config(page_title="Advanced Dataset Generator", page_icon="🚀", layout="wide")

st.title("🚀 Advanced Dataset Generator")
st.markdown("Generate custom datasets with full control over structure, data types, and value ranges.")

# Initialize session state for custom columns
if 'columns' not in st.session_state:
    st.session_state.columns = []

# Sidebar for controls
with st.sidebar:
    st.header("⚙️ Configuration")
    
    st.subheader("Smart Suggestions")
    template = st.selectbox("Load Template", ["None", "E-commerce Sales", "User Profiles", "Sensor Data"])
    
    if st.button("Apply Template"):
        if template == "E-commerce Sales":
            st.session_state.columns = [
                {"name": "OrderID", "type": "Integer", "min": 1000, "max": 9999, "missing": 0},
                {"name": "Price", "type": "Float", "min": 10.0, "max": 500.0, "missing": 2},
                {"name": "Category", "type": "Text", "values": "Electronics, Clothing, Home, Toys", "missing": 5},
                {"name": "Quantity", "type": "Integer", "min": 1, "max": 10, "missing": 1}
            ]
        elif template == "User Profiles":
            st.session_state.columns = [
                {"name": "UserID", "type": "Integer", "min": 10000, "max": 99999, "missing": 0},
                {"name": "Age", "type": "Integer", "min": 18, "max": 65, "missing": 1},
                {"name": "Income", "type": "Float", "min": 30000.0, "max": 120000.0, "missing": 5},
                {"name": "Role", "type": "Text", "values": "Admin, User, Guest", "missing": 0}
            ]
        elif template == "Sensor Data":
            st.session_state.columns = [
                {"name": "SensorID", "type": "Text", "values": "S1, S2, S3, S4", "missing": 0},
                {"name": "Temperature", "type": "Float", "min": -20.0, "max": 50.0, "missing": 1},
                {"name": "Humidity", "type": "Float", "min": 0.0, "max": 100.0, "missing": 1},
                {"name": "Status", "type": "Text", "values": "Normal, Warning, Critical", "missing": 0}
            ]
        if template != "None":
            st.rerun()

    st.divider()
    num_rows = st.number_input("Number of Rows", min_value=1, max_value=1000000, value=1000, step=100)

# Main area for building custom structure
st.header("🛠️ Dataset Structure")

with st.container(border=True):
    col1, col2, col3, col4, col5 = st.columns(5)
    with col1:
        new_col_name = st.text_input("Column Name", placeholder="e.g. Age")
    with col2:
        new_col_type = st.selectbox("Data Type", ["Integer", "Float", "Text"])
    with col3:
        if new_col_type in ["Integer", "Float"]:
            col_min = st.number_input("Min", value=0.0 if new_col_type == "Float" else 0)
        else:
            col_values = st.text_input("Values (comma separated)", placeholder="e.g. A, B, C")
    with col4:
        if new_col_type in ["Integer", "Float"]:
            col_max = st.number_input("Max", value=100.0 if new_col_type == "Float" else 100)
        else:
            st.write("") # Placeholder
    with col5:
        col_missing = st.number_input("% Missing", min_value=0, max_value=100, value=0)

    if st.button("➕ Add Column", use_container_width=True):
        if new_col_name:
            col_data = {
                "name": new_col_name,
                "type": new_col_type,
                "missing": col_missing
            }
            if new_col_type == "Integer":
                col_data["min"] = int(col_min)
                col_data["max"] = int(col_max)
            elif new_col_type == "Float":
                col_data["min"] = float(col_min)
                col_data["max"] = float(col_max)
            else:
                col_data["values"] = col_values
            st.session_state.columns.append(col_data)
            st.rerun()
        else:
            st.warning("Please enter a column name.")

# Display current columns
if st.session_state.columns:
    st.subheader(f"Current Columns ({len(st.session_state.columns)})")
    
    # We create a dataframe just to show the current schema nicely
    schema_df = pd.DataFrame(st.session_state.columns)
    st.dataframe(schema_df, use_container_width=True)
    
    col_to_del = st.selectbox("Select column to remove", [c["name"] for c in st.session_state.columns], index=None)
    if st.button("Remove Selected Column") and col_to_del:
        st.session_state.columns = [c for c in st.session_state.columns if c["name"] != col_to_del]
        st.rerun()
    
    st.divider()
    
    if st.button("🚀 Generate Dataset", type="primary", use_container_width=True):
        with st.spinner("Generating dataset..."):
            df_data = {}
            for col in st.session_state.columns:
                if col["type"] == "Integer":
                    values = np.random.randint(col["min"], col["max"] + 1, num_rows)
                elif col["type"] == "Float":
                    values = np.random.uniform(col["min"], col["max"], num_rows)
                elif col["type"] == "Text":
                    options = [x.strip() for x in col["values"].split(",") if x.strip()]
                    if not options:
                        options = ["Unknown"]
                    values = np.random.choice(options, num_rows)
                
                # Convert to float/object based on type so np.nan can be inserted
                if col["type"] in ["Integer", "Float"]:
                    values = values.astype(float)
                else:
                    values = values.astype(object)
                    
                # Add missing values
                if col["missing"] > 0:
                    num_missing = int(num_rows * (col["missing"] / 100))
                    if num_missing > 0:
                        missing_indices = np.random.choice(num_rows, num_missing, replace=False)
                        values[missing_indices] = np.nan
                    
                df_data[col["name"]] = values
                
            df = pd.DataFrame(df_data)
            
            # Convert back to Int64 if there are missing values in integer columns
            # so they display nicely without being floats if possible, or just leave as float.
            for col in st.session_state.columns:
                if col["type"] == "Integer":
                    df[col["name"]] = df[col["name"]].astype('Int64')
            
            st.session_state.generated_df = df
        st.success(f"Successfully generated {num_rows} rows!")

if "generated_df" in st.session_state:
    df = st.session_state.generated_df
    
    st.header("📊 Data Preview")
    st.dataframe(df.head(100), use_container_width=True)
    st.caption("Showing top 100 rows for preview.")
    
    st.header("📈 Statistics")
    st.dataframe(df.describe(include="all"), use_container_width=True)
    
    st.header("📉 Visualization")
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    if numeric_cols:
        viz_col = st.selectbox("Select column to visualize", numeric_cols)
        # Using a simple histogram for numerical data
        hist_values = np.histogram(df[viz_col].dropna(), bins=20)[0]
        st.bar_chart(pd.DataFrame(hist_values))
        st.caption(f"Histogram for {viz_col}")
    else:
        st.info("Add a numeric column (Integer or Float) to see visualizations.")
    
    st.header("💾 Export")
    col_csv, col_excel = st.columns(2)
    
    with col_csv:
        csv = df.to_csv(index=False).encode('utf-8')
        st.download_button(
            label="Download CSV",
            data=csv,
            file_name="dataset.csv",
            mime="text/csv",
            use_container_width=True
        )
    
    with col_excel:
        buffer = io.BytesIO()
        with pd.ExcelWriter(buffer, engine='xlsxwriter') as writer:
            df.to_excel(writer, index=False, sheet_name='Dataset')
        
        st.download_button(
            label="Download Excel",
            data=buffer.getvalue(),
            file_name="dataset.xlsx",
            mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            use_container_width=True
        )
